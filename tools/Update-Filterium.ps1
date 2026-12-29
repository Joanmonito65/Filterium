<#
.SYNOPSIS
    Safely update Filterium from the latest verified stable Chromium MV2 release.

.DESCRIPTION
    Checks the Filterium checkout and remotes, verifies the latest official
    uBlock Origin stable release, confirms its source is the full Chromium
    Manifest V2 extension, merges it without overwriting local work, updates
    version records, runs the project lint and test commands, builds and checks
    a versioned Chromium ZIP, then commits and pushes to Filterium on GitHub.

    The script never creates a GitHub release. It refuses a dirty checkout,
    unexpected remotes, a downgrade, an unverified baseline, or a non-fast-
    forward push. A failed merge is aborted; a commit is preserved if upload
    fails so the user can retry the push.

.PARAMETER DryRun
    Verify the checkout, GitHub state, stable release, tag commit, and MV2
    manifest, then report the planned action. It does not modify the working
    tree, build, commit, package, or push. Git fetches may refresh local
    remote-tracking refs and the verified upstream tag.

.EXAMPLE
    .\Update-Filterium.ps1

.EXAMPLE
    .\Update-Filterium.ps1 -DryRun
#>

[CmdletBinding()]
param(
    [switch] $DryRun
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'

$script:RepoRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$script:UpstreamApi = 'https://api.github.com/repos/gorhill/uBlock/releases/latest'
$script:UpstreamUrlPattern = '^(https://github\.com/gorhill/uBlock(?:\.git)?/?|git@github\.com:gorhill/uBlock(?:\.git)?)$'
$script:OriginUrlPattern = '^(https://github\.com/Joanmonito65/Filterium(?:\.git)?/?|git@github\.com:Joanmonito65/Filterium(?:\.git)?)$'
$script:RemoteBranch = 'main'
$script:BuildDirectory = Join-Path $script:RepoRoot 'dist\build'
$script:BuildPath = Join-Path $script:BuildDirectory 'Filterium.chromium'
$script:LogDirectory = Join-Path $script:BuildDirectory 'update-logs'
$script:GitExe = $null
$script:MergeInProgress = $false
$script:TranscriptStarted = $false
$script:Mutex = $null
$script:MutexOwned = $false
$script:PreUpdateHead = $null
$script:GitHubCurrent = $false
$script:RunTimer = [System.Diagnostics.Stopwatch]::StartNew()
$script:Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Write-Stage {
    param([int] $Number, [int] $Total, [string] $Title)
    Write-Host ''
    Write-Host ("[{0}/{1}] {2}" -f $Number, $Total, $Title) -ForegroundColor Cyan
}

function Write-Status {
    param(
        [ValidateSet('OK', 'INFO', 'WARN', 'FAIL')][string] $Kind,
        [string] $Message
    )
    $color = switch ($Kind) {
        'OK' { 'Green' }
        'INFO' { 'Gray' }
        'WARN' { 'Yellow' }
        'FAIL' { 'Red' }
    }
    Write-Host ("  [{0}] {1}" -f $Kind, $Message) -ForegroundColor $color
}

function Get-RequiredCommandPath {
    param([Parameter(Mandatory = $true)][string] $Name)
    $command = Get-Command -Name $Name -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($null -eq $command) {
        throw "Required command '$Name' was not found. Install it or add it to PATH."
    }
    if ([string]::IsNullOrWhiteSpace([string] $command.Source)) {
        throw "Could not resolve an executable path for '$Name'."
    }
    return [string] $command.Source
}

function Invoke-Git {
    param(
        [Parameter(Mandatory = $true)][string[]] $Arguments,
        [switch] $AllowFailure
    )
    $lines = @(& $script:GitExe -C $script:RepoRoot @Arguments 2>&1 | ForEach-Object { [string] $_ })
    $exitCode = $LASTEXITCODE
    $text = $lines -join "`n"
    if ($exitCode -ne 0 -and -not $AllowFailure) {
        $commandText = 'git ' + ($Arguments -join ' ')
        throw "$commandText failed (exit $exitCode).`n$text"
    }
    return [pscustomobject] @{
        ExitCode = $exitCode
        Lines = $lines
        Text = $text
    }
}

function Get-GitValue {
    param([Parameter(Mandatory = $true)][string[]] $Arguments)
    $result = Invoke-Git -Arguments $Arguments
    return $result.Text.Trim()
}

function Get-OnlyRemoteUrl {
    param([Parameter(Mandatory = $true)][string[]] $Arguments, [string] $Label)
    $result = Invoke-Git -Arguments $Arguments
    $urls = @($result.Lines | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
    if ($urls.Count -ne 1) {
        throw "$Label must have exactly one URL configured."
    }
    return [string] $urls[0].Trim()
}

function Read-Utf8File {
    param([Parameter(Mandatory = $true)][string] $Path)
    if (-not (Test-Path -LiteralPath $Path -PathType Leaf)) {
        throw "Required project file is missing: $Path"
    }
    return [System.IO.File]::ReadAllText($Path, [System.Text.Encoding]::UTF8)
}

function Write-Utf8FileAtomically {
    param(
        [Parameter(Mandatory = $true)][string] $Path,
        [Parameter(Mandatory = $true)][string] $Contents
    )
    $temporaryPath = $Path + '.filterium-update-' + [guid]::NewGuid().ToString('N') + '.tmp'
    try {
        [System.IO.File]::WriteAllText($temporaryPath, $Contents, $script:Utf8NoBom)
        Move-Item -LiteralPath $temporaryPath -Destination $Path -Force -ErrorAction Stop
    }
    finally {
        if (Test-Path -LiteralPath $temporaryPath -PathType Leaf) {
            Remove-Item -LiteralPath $temporaryPath -Force -ErrorAction SilentlyContinue
        }
    }
}

function Replace-ExactlyOneLine {
    param(
        [Parameter(Mandatory = $true)][string] $Path,
        [Parameter(Mandatory = $true)][string] $Pattern,
        [Parameter(Mandatory = $true)][string] $Replacement,
        [Parameter(Mandatory = $true)][string] $Label
    )
    $contents = Read-Utf8File -Path $Path
    $matches = [regex]::Matches($contents, $Pattern)
    if ($matches.Count -ne 1) {
        throw "$Label must match exactly once in $Path; refusing to rewrite the document."
    }
    $match = $matches[0]
    $updated = $contents.Substring(0, $match.Index) + $Replacement +
        $contents.Substring($match.Index + $match.Length)
    Write-Utf8FileAtomically -Path $Path -Contents $updated
}

function Write-UpstreamRecord {
    param(
        [string] $Tag,
        [string] $Commit,
        [string] $ReleaseDate,
        [string] $SyncDate,
        [string] $FilteriumVersion
    )
    $path = Join-Path $script:RepoRoot 'UPSTREAM.md'
    $contents = Read-Utf8File -Path $path
    $block = @"
<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->
- Upstream repository: https://github.com/gorhill/uBlock
- Upstream project: uBlock Origin
- Upstream release: $Tag
- Stable tag: ``$Tag``
- Exact commit: ``$Commit``
- Release date: $ReleaseDate
- Last synchronized: $SyncDate
- Official release record: https://github.com/gorhill/uBlock/releases/tag/$Tag
- Chromium manifest: Manifest V2, background page ``background.html``, minimum Chromium 119.
<!-- END FILTERIUM UPSTREAM BASELINE -->
"@
    $pattern = '(?s)<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->.*?<!-- END FILTERIUM UPSTREAM BASELINE -->'
    $matches = [regex]::Matches($contents, $pattern)
    if ($matches.Count -ne 1) {
        throw 'UPSTREAM.md must contain exactly one managed baseline block; refusing to rewrite it.'
    }
    $match = $matches[0]
    $updated = $contents.Substring(0, $match.Index) + $block.TrimEnd() +
        $contents.Substring($match.Index + $match.Length)
    Write-Utf8FileAtomically -Path $path -Contents $updated
    Replace-ExactlyOneLine -Path $path `
        -Pattern '(?m)^- Filterium version: `[^`]+`[^\r\n]*(?=\r?$)' `
        -Replacement ("- Filterium version: ``$FilteriumVersion`` (based on the stable upstream release recorded above).") `
        -Label 'Filterium release line'
}

function Write-ProjectStatus {
    param([string] $Tag, [string] $Commit, [string] $FilteriumVersion)
    $path = Join-Path $script:RepoRoot 'PROJECT_STATUS.md'
    $contents = Read-Utf8File -Path $path
    $block = @"
<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->
- Upstream base: uBlock Origin $Tag, stable tag ``$Tag``.
- Exact upstream commit: ``$Commit``.
<!-- END FILTERIUM UPSTREAM BASELINE -->
"@
    $pattern = '(?s)<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->.*?<!-- END FILTERIUM UPSTREAM BASELINE -->'
    $matches = [regex]::Matches($contents, $pattern)
    if ($matches.Count -ne 1) {
        throw 'PROJECT_STATUS.md must contain exactly one managed baseline block; refusing to rewrite it.'
    }
    $match = $matches[0]
    $contents = $contents.Substring(0, $match.Index) + $block.TrimEnd() +
        $contents.Substring($match.Index + $match.Length)
    Write-Utf8FileAtomically -Path $path -Contents $contents
    Replace-ExactlyOneLine -Path $path `
        -Pattern '(?m)^- Current Filterium release: `[^`]+`; see \[VERSIONING\.md\]\(VERSIONING\.md\) before changing any version\.(?=\r?$)' `
        -Replacement ("- Current Filterium release: ``$FilteriumVersion``; see [VERSIONING.md](VERSIONING.md) before changing any version.") `
        -Label 'Current Filterium release line'
    Replace-ExactlyOneLine -Path $path `
        -Pattern '(?m)^- The current Filterium build uses uBlock Origin \d+\.\d+\.\d+\.(?=\r?$)' `
        -Replacement ("- The current Filterium build uses uBlock Origin $Tag.") `
        -Label 'Current upstream version line'
}

function Write-ReadmeVersion {
    param([string] $FilteriumVersion)
    $path = Join-Path $script:RepoRoot 'README.md'
    Replace-ExactlyOneLine -Path $path `
        -Pattern '(?m)^The current Filterium version is `[^`]+`\.' `
        -Replacement ("The current Filterium version is ``$FilteriumVersion``.") `
        -Label 'Current README version line'
}

function Add-ChangelogEntry {
    param([string] $Tag, [string] $Commit, [string] $ReleaseDate, [string] $FilteriumVersion)
    $path = Join-Path $script:RepoRoot 'CHANGELOG.md'
    $contents = Read-Utf8File -Path $path
    $header = '# Filterium changes'
    if (-not $contents.StartsWith($header, [System.StringComparison]::Ordinal)) {
        throw 'CHANGELOG.md has an unexpected header; refusing to insert an update entry.'
    }
    if ($contents.Contains("Stable upstream update - $Tag")) {
        throw "CHANGELOG.md already contains an entry for upstream stable tag $Tag. Review the release record before updating."
    }
    $entry = @"

## Stable upstream update - $Tag ($ReleaseDate)

- Updated Filterium $FilteriumVersion to the official stable uBlock Origin release tag ``$Tag`` (commit ``$Commit``).
- Confirmed the upstream source remains the full Chromium Manifest V2 implementation.
- Rebuilt, checked, and packaged the Chromium extension as ``Filterium_$FilteriumVersion.chromium.zip``.

"@
    $updated = $header + $entry + $contents.Substring($header.Length).TrimStart("`r", "`n")
    Write-Utf8FileAtomically -Path $path -Contents $updated
}

function Get-CurrentFilteriumVersion {
    $packagePath = Join-Path $script:RepoRoot 'package.json'
    $package = Read-Utf8File -Path $packagePath | ConvertFrom-Json
    $upstreamPath = Join-Path $script:RepoRoot 'dist\version'
    $upstreamVersion = (Read-Utf8File -Path $upstreamPath).Trim()
    $filteriumVersion = [string] $package.version
    $stage = [string] $package.filteriumStage
    if ($filteriumVersion -notmatch '^\d+\.\d+\.\d+$') {
        throw 'package.json version must contain three numeric Filterium components; read VERSIONING.md and repair the metadata before updating.'
    }
    if ($stage -notin @('', 'a', 'b', 'p')) {
        throw 'package.json filteriumStage must be empty, a, b, or p.'
    }
    if ($upstreamVersion -notmatch '^\d+\.\d+\.\d+$') {
        throw 'dist/version must contain three numeric upstream components.'
    }
    return [pscustomobject] @{
        Package = $package
        Upstream = $upstreamVersion
        Full = "$filteriumVersion$stage`x$upstreamVersion"
    }
}

function Test-RemoteRelease {
    param([string] $Tag)
    $release = Invoke-RestMethod -Uri $script:UpstreamApi -Method Get -TimeoutSec 30 -Headers @{
        Accept = 'application/vnd.github+json'
        'User-Agent' = 'Filterium-Stable-Updater'
        'X-GitHub-Api-Version' = '2022-11-28'
    }
    if ($release.draft -eq $true -or $release.prerelease -eq $true) {
        throw 'GitHub returned a draft or pre-release. Refusing to use it as the stable baseline.'
    }
    $latestTag = [string] $release.tag_name
    if ($latestTag -notmatch '^\d+\.\d+\.\d+$') {
        throw "The latest official release tag '$latestTag' is not a stable numeric version."
    }
    if ([version] $latestTag -lt [version] $Tag) {
        throw "The latest official stable release $latestTag is older than the recorded baseline $Tag; refusing a downgrade."
    }
    if ([string]::IsNullOrWhiteSpace([string] $release.published_at)) {
        throw "The official release record for $latestTag has no publication date."
    }
    $releaseDate = ([datetimeoffset]::Parse([string] $release.published_at)).UtcDateTime.ToString('yyyy-MM-dd')
    return [pscustomobject] @{
        Tag = $latestTag
        Date = $releaseDate
        Url = [string] $release.html_url
    }
}

function Test-Mv2Tag {
    param([string] $Tag)
    $manifestText = Get-GitValue -Arguments @('show', "${Tag}:platform/chromium/manifest.json")
    try { $manifest = $manifestText | ConvertFrom-Json }
    catch { throw "Could not parse the Chromium manifest at stable tag $Tag." }
    if ([int] $manifest.manifest_version -ne 2 -or
        [string]::IsNullOrWhiteSpace([string] $manifest.background.page)) {
        throw "Stable tag $Tag is not the full Chromium Manifest V2 extension with a background page."
    }
    return $manifest
}

function Invoke-CheckedCommand {
    param(
        [Parameter(Mandatory = $true)][string] $FilePath,
        [Parameter(Mandatory = $true)][string[]] $Arguments,
        [Parameter(Mandatory = $true)][string] $Label
    )
    Write-Host ("  -> {0}" -f $Label) -ForegroundColor Gray
    Push-Location -LiteralPath $script:RepoRoot
    try {
        & $FilePath @Arguments
        $exitCode = $LASTEXITCODE
    }
    finally {
        Pop-Location
    }
    if ($exitCode -ne 0) {
        throw "$Label failed with exit code $exitCode. No GitHub push was attempted."
    }
}

function Test-BuildAndArchive {
    param([string] $FilteriumVersion, [string] $UpstreamVersion)
    $manifestPath = Join-Path $script:BuildPath 'manifest.json'
    if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
        throw "The Chromium build did not create its manifest: $manifestPath"
    }
    try { $manifest = Read-Utf8File -Path $manifestPath | ConvertFrom-Json }
    catch { throw 'The built Chromium manifest is not valid JSON.' }
    if ([int] $manifest.manifest_version -ne 2 -or [string] $manifest.name -ne 'Filterium') {
        throw 'Build output is not the named Filterium Chromium Manifest V2 extension.'
    }
    if ([string] $manifest.version_name -ne $FilteriumVersion) {
        throw "Built version_name '$($manifest.version_name)' does not match VERSIONING.md metadata '$FilteriumVersion'."
    }
    if ([string] $manifest.version -notmatch (('^' + [regex]::Escape($UpstreamVersion) + '\.\d+$'))) {
        throw "Built Chromium version '$($manifest.version)' does not match upstream base $UpstreamVersion plus a numeric packaging revision."
    }
    if ([string] $manifest.background.page -ne 'background.html') {
        throw 'The built MV2 manifest is missing the expected background page.'
    }
    $archivePath = Join-Path $script:BuildDirectory "Filterium_$FilteriumVersion.chromium.zip"
    if (-not (Test-Path -LiteralPath $archivePath -PathType Leaf)) {
        throw "The versioned Chromium ZIP was not generated: $archivePath"
    }
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $archive = $null
    try {
        $archive = [System.IO.Compression.ZipFile]::OpenRead($archivePath)
        $manifestEntry = $archive.GetEntry('Filterium.chromium/manifest.json')
        if ($null -eq $manifestEntry -or $manifestEntry.Length -le 0) {
            throw 'The versioned ZIP is missing Filterium.chromium/manifest.json.'
        }
        if ($archive.Entries.Count -lt 2) {
            throw 'The versioned ZIP is unexpectedly empty.'
        }
    }
    finally {
        if ($null -ne $archive) { $archive.Dispose() }
    }
    return $archivePath
}

function Copy-VerifiedArchive {
    param([string] $ArchivePath, [string] $FilteriumVersion)
    $outputDirectory = [System.IO.Path]::GetFullPath((Join-Path $script:RepoRoot '..\..\outputs'))
    New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
    $outputPath = Join-Path $outputDirectory "Filterium_$FilteriumVersion.chromium.zip"
    $temporaryPath = $outputPath + '.' + [guid]::NewGuid().ToString('N') + '.tmp'
    try {
        Copy-Item -LiteralPath $ArchivePath -Destination $temporaryPath -ErrorAction Stop
        $sourceHash = (Get-FileHash -LiteralPath $ArchivePath -Algorithm SHA256).Hash
        $copyHash = (Get-FileHash -LiteralPath $temporaryPath -Algorithm SHA256).Hash
        if ($sourceHash -ne $copyHash) { throw 'The copied ZIP did not match the verified build archive.' }
        Move-Item -LiteralPath $temporaryPath -Destination $outputPath -Force -ErrorAction Stop
    }
    finally {
        if (Test-Path -LiteralPath $temporaryPath -PathType Leaf) {
            Remove-Item -LiteralPath $temporaryPath -Force -ErrorAction SilentlyContinue
        }
    }
    return $outputPath
}

function Write-UpdateReport {
    param([string] $BaseCommit, [string] $TargetCommit)
    $result = Invoke-Git -Arguments @('diff', '--name-status', "$BaseCommit..$TargetCommit")
    $changes = @($result.Lines | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
    if ($changes.Count -eq 0) {
        Write-Status -Kind INFO -Message 'No source files changed in this update.'
        return
    }
    $added = @($changes | Where-Object { $_ -match '^A\s' }).Count
    $modified = @($changes | Where-Object { $_ -match '^M\s' }).Count
    $deleted = @($changes | Where-Object { $_ -match '^D\s' }).Count
    $renamed = @($changes | Where-Object { $_ -match '^R\d*\s' }).Count
    Write-Host ''
    Write-Host 'Change summary' -ForegroundColor Cyan
    Write-Host ("  {0} added, {1} modified, {2} deleted, {3} renamed ({4} paths total)." -f `
        $added, $modified, $deleted, $renamed, $changes.Count)
    foreach ($change in ($changes | Select-Object -First 25)) {
        Write-Host ("  {0}" -f $change) -ForegroundColor DarkGray
    }
    if ($changes.Count -gt 25) {
        Write-Host ("  ... and {0} more paths." -f ($changes.Count - 25)) -ForegroundColor DarkGray
    }
}

try {
    $script:GitExe = Get-RequiredCommandPath -Name 'git.exe'
    $npmCmd = Get-RequiredCommandPath -Name 'npm.cmd'
    $bashExe = $null
    if (-not [string]::IsNullOrWhiteSpace($env:ProgramFiles)) {
        $gitBashCandidate = Join-Path $env:ProgramFiles 'Git\bin\bash.exe'
        if (Test-Path -LiteralPath $gitBashCandidate -PathType Leaf) {
            $bashExe = $gitBashCandidate
        }
    }
    if ($null -eq $bashExe) {
        $bashExe = Get-RequiredCommandPath -Name 'bash.exe'
    }

    New-Item -ItemType Directory -Path $script:LogDirectory -Force | Out-Null
    $logPath = Join-Path $script:LogDirectory ('update-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff') + '.log')
    try {
        Start-Transcript -Path $logPath -ErrorAction Stop | Out-Null
        $script:TranscriptStarted = $true
        Get-ChildItem -LiteralPath $script:LogDirectory -Filter 'update-*.log' -File |
            Sort-Object LastWriteTime -Descending |
            Select-Object -Skip 15 |
            Remove-Item -Force -ErrorAction SilentlyContinue
    }
    catch {
        Write-Status -Kind WARN -Message 'Could not start a run log; update will continue without a transcript.'
    }

    $script:Mutex = New-Object System.Threading.Mutex($false, 'Local\FilteriumStableUpdater')
    try { $script:MutexOwned = $script:Mutex.WaitOne(0) }
    catch [System.Threading.AbandonedMutexException] { $script:MutexOwned = $true }
    if (-not $script:MutexOwned) { throw 'Another Filterium updater run is already in progress.' }

    Write-Host ''
    Write-Host 'FILTERIUM STABLE UPDATER' -ForegroundColor Cyan
    Write-Host ("Repository: {0}" -f $script:RepoRoot) -ForegroundColor DarkGray
    if ($DryRun) {
        Write-Status -Kind INFO -Message 'Mode: dry run; source files, build, commit, package output, and GitHub will not be changed.'
    }
    else {
        Write-Status -Kind INFO -Message 'Mode: verify, merge stable upstream if needed, test, build, commit, and push.'
    }

    Write-Stage -Number 1 -Total 8 -Title 'Checking tools, repository, branch, and local work'
    $gitVersion = Get-GitValue -Arguments @('--version')
    Write-Status -Kind OK -Message $gitVersion
    $branch = Get-GitValue -Arguments @('branch', '--show-current')
    if ($branch -notin @('filterium/stable', 'main')) {
        throw "Current branch '$branch' is not filterium/stable or main; switch to the project branch before updating."
    }
    $status = Invoke-Git -Arguments @('status', '--porcelain=v1', '--untracked-files=all')
    if (-not [string]::IsNullOrWhiteSpace($status.Text)) {
        throw "The Filterium working tree has changes. Save them before running the updater:`n$($status.Text)"
    }
    $script:PreUpdateHead = Get-GitValue -Arguments @('rev-parse', 'HEAD')
    [void] (Get-GitValue -Arguments @('var', 'GIT_AUTHOR_IDENT'))
    [void] (Get-GitValue -Arguments @('var', 'GIT_COMMITTER_IDENT'))
    Write-Status -Kind OK -Message ("Clean checkout on branch {0}; Git commit identity is configured." -f $branch)

    $upstreamFetch = Get-OnlyRemoteUrl -Arguments @('remote', 'get-url', '--all', 'upstream') -Label 'Upstream fetch remote'
    $upstreamPush = Get-OnlyRemoteUrl -Arguments @('remote', 'get-url', '--push', '--all', 'upstream') -Label 'Upstream push remote'
    if ($upstreamFetch -notmatch $script:UpstreamUrlPattern -or $upstreamPush -notmatch $script:UpstreamUrlPattern) {
        throw "The upstream remote must use the official gorhill/uBlock repository for both fetch and push URLs."
    }
    $originFetch = Get-OnlyRemoteUrl -Arguments @('remote', 'get-url', '--all', 'origin') -Label 'Filterium fetch remote'
    $originPush = Get-OnlyRemoteUrl -Arguments @('remote', 'get-url', '--push', '--all', 'origin') -Label 'Filterium push remote'
    if ($originFetch -notmatch $script:OriginUrlPattern -or $originPush -notmatch $script:OriginUrlPattern) {
        throw 'The origin fetch and push remotes must both point to Joanmonito65/Filterium.'
    }
    Write-Status -Kind OK -Message 'Upstream and Filterium fetch/push remotes match the expected GitHub repositories.'

    $versionInfo = Get-CurrentFilteriumVersion
    $upstreamDoc = Read-Utf8File -Path (Join-Path $script:RepoRoot 'UPSTREAM.md')
    $tagMatch = [regex]::Match($upstreamDoc, '(?m)^- Stable tag: `([^`]+)`(?=\r?$)')
    $commitMatch = [regex]::Match($upstreamDoc, '(?m)^- Exact commit: `([0-9a-f]{40})`(?=\r?$)')
    if (-not $tagMatch.Success -or -not $commitMatch.Success) {
        throw 'UPSTREAM.md does not contain a stable tag and exact commit in the expected record. Refusing to guess the baseline.'
    }
    $currentTag = $tagMatch.Groups[1].Value
    $recordedCommit = $commitMatch.Groups[1].Value
    if ($currentTag -notmatch '^\d+\.\d+\.\d+$') {
        throw "UPSTREAM.md stable tag '$currentTag' is not a stable three-part version."
    }
    if ($versionInfo.Upstream -ne $currentTag) {
        throw "dist/version ($($versionInfo.Upstream)) and UPSTREAM.md ($currentTag) disagree. Review VERSIONING.md and reconcile the baseline first."
    }
    Write-Status -Kind INFO -Message ("Current Filterium version: {0}; recorded stable base: {1}." -f $versionInfo.Full, $currentTag)

    Write-Stage -Number 2 -Total 8 -Title 'Verifying GitHub state and official stable release'
    [void] (Invoke-Git -Arguments @('fetch', '--no-tags', 'origin', "refs/heads/$script:RemoteBranch`:refs/remotes/origin/$script:RemoteBranch"))
    $aheadBehind = Get-GitValue -Arguments @('rev-list', '--left-right', '--count', "origin/$script:RemoteBranch...HEAD")
    $counts = @($aheadBehind -split '\s+' | Where-Object { $_ -ne '' })
    if ($counts.Count -ne 2) { throw 'Could not determine whether the local branch is synchronized with GitHub.' }
    $remoteOnly = [int] $counts[0]
    $localOnly = [int] $counts[1]
    if ($remoteOnly -gt 0) {
        throw "GitHub main contains $remoteOnly commit(s) missing locally. Nothing was overwritten; review/pull the remote changes, then run the updater again."
    }
    Write-Status -Kind OK -Message ("GitHub main is an ancestor of this checkout; {0} local commit(s) are queued for push." -f $localOnly)

    Write-Status -Kind INFO -Message 'Reading the official latest stable uBlock Origin release record...'
    $release = Test-RemoteRelease -Tag $currentTag
    $latestTag = $release.Tag
    Invoke-Git -Arguments @('fetch', '--no-tags', 'upstream', "refs/tags/${currentTag}:refs/tags/${currentTag}") | Out-Null
    $currentTagCommit = Get-GitValue -Arguments @('rev-parse', "refs/tags/${currentTag}^{commit}")
    if ($currentTagCommit -ne $recordedCommit) {
        throw "The local upstream tag $currentTag resolves to a different commit than UPSTREAM.md. Refusing a baseline mismatch."
    }
    [void] (Invoke-Git -Arguments @('merge-base', '--is-ancestor', "refs/tags/$currentTag", 'HEAD'))
    [void] (Test-Mv2Tag -Tag $currentTag)

    Invoke-Git -Arguments @('fetch', '--no-tags', 'upstream', "refs/tags/${latestTag}:refs/tags/${latestTag}") | Out-Null
    $latestCommit = Get-GitValue -Arguments @('rev-parse', "refs/tags/${latestTag}^{commit}")
    [void] (Test-Mv2Tag -Tag $latestTag)
    if ($latestTag -eq $currentTag -and $latestCommit -ne $recordedCommit) {
        throw "The current stable tag $currentTag moved to a different commit. Stop and review the official release record."
    }
    Write-Status -Kind OK -Message ("Official stable release {0} verified ({1}, commit {2})." -f $latestTag, $release.Date, $latestCommit.Substring(0, 12))

    if ($DryRun) {
        if ($latestTag -ne $currentTag) {
            $mergePreview = Invoke-Git -Arguments @('merge-tree', '--write-tree', 'HEAD', $latestTag) -AllowFailure
            if ($mergePreview.ExitCode -eq 0) {
                Write-Status -Kind OK -Message 'Git preview found no merge conflicts.'
            }
            elseif ($mergePreview.ExitCode -eq 1) {
                throw "Dry-run merge preview found conflicts. No source files were changed:`n$($mergePreview.Text)"
            }
            else {
                throw "Git could not preview the merge without changing files (exit $($mergePreview.ExitCode)). Update Git or inspect the merge manually:`n$($mergePreview.Text)"
            }
        }
        Write-Host ''
        Write-Host 'DRY RUN COMPLETE' -ForegroundColor Green
        Write-Host ("  Stable baseline: {0} -> {1}" -f $currentTag, $latestTag)
        Write-Host ("  Filterium release name would be: {0}{1}x{2}" -f $versionInfo.Package.version, $versionInfo.Package.filteriumStage, $latestTag)
        Write-Host '  No source files, build output, commit, ZIP output, or GitHub branch was changed.'
        Write-Host '  GitHub fetches may have refreshed local tag/remote-tracking references.'
        return
    }

    if ($latestTag -ne $currentTag) {
        Write-Stage -Number 3 -Total 8 -Title 'Merging verified stable upstream with a recovery point'
        $suffix = (Get-Date).ToUniversalTime().ToString('yyyyMMdd-HHmmss-fff')
        $safetyBranch = "filterium/pre-update/$suffix"
        Invoke-Git -Arguments @('branch', $safetyBranch) | Out-Null
        Write-Status -Kind INFO -Message "Local recovery branch saved: $safetyBranch"
        $script:MergeInProgress = $true
        $merge = Invoke-Git -Arguments @('merge', '--no-ff', '--no-commit', $latestTag) -AllowFailure
        if ($merge.ExitCode -ne 0) {
            $conflicts = Invoke-Git -Arguments @('diff', '--name-only', '--diff-filter=U') -AllowFailure
            $abort = Invoke-Git -Arguments @('merge', '--abort') -AllowFailure
            if ($abort.ExitCode -eq 0) { $script:MergeInProgress = $false }
            throw "Stable tag $latestTag could not be merged cleanly. The merge was aborted; the recovery branch remains.`nConflicting paths:`n$($conflicts.Text)`nGit details:`n$($merge.Text)"
        }

        $mergedVersionInfo = Get-CurrentFilteriumVersion
        if ($mergedVersionInfo.Upstream -ne $latestTag) {
            throw "Merged source dist/version ($($mergedVersionInfo.Upstream)) does not match verified tag $latestTag. Merge will be aborted."
        }
        $syncDate = (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd')
        Write-UpstreamRecord -Tag $latestTag -Commit $latestCommit -ReleaseDate $release.Date `
            -SyncDate $syncDate -FilteriumVersion $mergedVersionInfo.Full
        Write-ProjectStatus -Tag $latestTag -Commit $latestCommit -FilteriumVersion $mergedVersionInfo.Full
        Write-ReadmeVersion -FilteriumVersion $mergedVersionInfo.Full
        Add-ChangelogEntry -Tag $latestTag -Commit $latestCommit -ReleaseDate $release.Date `
            -FilteriumVersion $mergedVersionInfo.Full
        $versionInfo = $mergedVersionInfo
        Write-Status -Kind OK -Message "Merged upstream stable tag $latestTag without conflicts."
    }
    else {
        Write-Stage -Number 3 -Total 8 -Title 'Checking stable baseline'
        Write-Status -Kind OK -Message "Already based on the latest verified stable tag $currentTag."
    }

    Write-Stage -Number 4 -Total 8 -Title 'Checking version records and local diff safety'
    $versionInfo = Get-CurrentFilteriumVersion
    if ($versionInfo.Upstream -ne $latestTag) {
        throw "Filterium upstream version $($versionInfo.Upstream) does not match verified stable tag $latestTag."
    }
    $statusAfterMerge = Invoke-Git -Arguments @('status', '--porcelain=v1', '--untracked-files=all')
    if ($latestTag -eq $currentTag -and -not [string]::IsNullOrWhiteSpace($statusAfterMerge.Text)) {
        throw "The checkout changed unexpectedly without an upstream merge; refusing to include unexpected files:`n$($statusAfterMerge.Text)"
    }
    [void] (Invoke-Git -Arguments @('diff', '--check'))
    Write-Status -Kind OK -Message ("Release metadata is {0} and working-tree whitespace checks passed." -f $versionInfo.Full)

    Write-Stage -Number 5 -Total 8 -Title 'Running project lint and regression tests'
    Invoke-CheckedCommand -FilePath $npmCmd -Arguments @('run', 'lint') -Label 'Full JavaScript and JSON lint'
    Invoke-CheckedCommand -FilePath $npmCmd -Arguments @('test') -Label 'Filterium regression test suite'
    Write-Status -Kind OK -Message 'Lint and regression tests passed.'

    Write-Stage -Number 6 -Total 8 -Title 'Building and validating the Chromium MV2 package'
    Invoke-CheckedCommand -FilePath $bashExe `
        -Arguments @('tools/make-chromium.sh', $versionInfo.Full) `
        -Label 'Chromium Manifest V2 build and versioned ZIP'
    $buildArchive = Test-BuildAndArchive -FilteriumVersion $versionInfo.Full -UpstreamVersion $versionInfo.Upstream
    Write-Status -Kind OK -Message "Built Filterium $($versionInfo.Full); manifest and ZIP contents passed checks."

    if ($latestTag -ne $currentTag) {
        Write-Stage -Number 7 -Total 8 -Title 'Saving the stable upstream merge to Git'
        [void] (Invoke-Git -Arguments @('add', '--update'))
        [void] (Invoke-Git -Arguments @('diff', '--cached', '--check'))
        [void] (Invoke-Git -Arguments @('commit', '-m', "Merge upstream stable uBlock Origin $latestTag into Filterium"))
        $script:MergeInProgress = $false
        Write-Status -Kind OK -Message 'Verified upstream merge and version records committed locally.'
    }
    else {
        Write-Stage -Number 7 -Total 8 -Title 'Preparing the existing Filterium commits'
        Write-Status -Kind INFO -Message 'No upstream merge commit is needed for this run.'
    }

    Write-Stage -Number 8 -Total 8 -Title 'Rechecking GitHub and pushing Filterium'
    [void] (Invoke-Git -Arguments @('fetch', '--no-tags', 'origin', "refs/heads/$script:RemoteBranch`:refs/remotes/origin/$script:RemoteBranch"))
    $aheadBehindFinal = Get-GitValue -Arguments @('rev-list', '--left-right', '--count', "origin/$script:RemoteBranch...HEAD")
    $finalCounts = @($aheadBehindFinal -split '\s+' | Where-Object { $_ -ne '' })
    if ($finalCounts.Count -ne 2) { throw 'Could not recheck the GitHub branch before pushing.' }
    if ([int] $finalCounts[0] -gt 0) {
        throw 'GitHub main changed during this run. The local merge/commit is preserved; sync and review the remote before retrying.'
    }
    $pendingCommits = [int] $finalCounts[1]
    $head = Get-GitValue -Arguments @('rev-parse', 'HEAD')
    if ($pendingCommits -gt 0) {
        $push = Invoke-Git -Arguments @('push', 'origin', "${branch}:$script:RemoteBranch") -AllowFailure
        if ($push.ExitCode -ne 0) {
            throw "GitHub push failed. Local commit(s) remain preserved; correct authentication or network access and retry.`n$($push.Text)"
        }
        Write-Status -Kind OK -Message ("Pushed {0} commit(s) to origin/{1}." -f $pendingCommits, $script:RemoteBranch)
    }
    else {
        Write-Status -Kind OK -Message 'GitHub already has the current Filterium commit; no push was needed.'
    }
    $script:GitHubCurrent = $true

    Write-UpdateReport -BaseCommit $script:PreUpdateHead -TargetCommit $head
    $outputZip = Copy-VerifiedArchive -ArchivePath $buildArchive -FilteriumVersion $versionInfo.Full
    $script:RunTimer.Stop()
    Write-Host ''
    Write-Host 'FILTERIUM UPDATE COMPLETE' -ForegroundColor Green
    Write-Host ("  Filterium: {0}" -f $versionInfo.Full)
    Write-Host ("  Stable upstream: uBlock Origin {0} ({1})" -f $latestTag, $latestCommit.Substring(0, 12))
    Write-Host ("  Branch: {0} -> origin/{1}" -f $branch, $script:RemoteBranch)
    Write-Host ("  Commit: {0}" -f $head.Substring(0, 12))
    Write-Host ("  Install ZIP: {0}" -f $outputZip)
    Write-Host ("  Elapsed: {0:n1} seconds" -f $script:RunTimer.Elapsed.TotalSeconds)
    Write-Host '  GitHub release: not created.'
    if ($script:TranscriptStarted) { Write-Host ("  Log: {0}" -f $logPath) -ForegroundColor DarkGray }
}
catch {
    if ($script:MergeInProgress) {
        $abort = Invoke-Git -Arguments @('merge', '--abort') -AllowFailure
        if ($abort.ExitCode -eq 0) {
            $script:MergeInProgress = $false
            Write-Status -Kind WARN -Message 'An uncommitted upstream merge was aborted; the pre-run checkout was restored.'
        }
        else {
            Write-Status -Kind FAIL -Message 'Automatic merge abort failed. Do not edit or reset the checkout; inspect Git status and the recovery branch.'
            Write-Host $abort.Text -ForegroundColor Red
        }
    }
    Write-Host ''
    Write-Host 'FILTERIUM UPDATE FAILED' -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    if ($script:GitHubCurrent) {
        Write-Status -Kind OK -Message 'The GitHub source commit is synchronized; a later local packaging/report step failed.'
    }
    Write-Host 'No GitHub release was created.' -ForegroundColor DarkGray
    if ($script:TranscriptStarted) { Write-Host ("Log: {0}" -f $logPath) -ForegroundColor DarkGray }
    exit 1
}
finally {
    if ($script:MutexOwned -and $null -ne $script:Mutex) {
        try { $script:Mutex.ReleaseMutex() } catch { }
    }
    if ($null -ne $script:Mutex) { $script:Mutex.Dispose() }
    if ($script:TranscriptStarted) {
        try { Stop-Transcript | Out-Null } catch { }
    }
}
