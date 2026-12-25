$ErrorActionPreference = 'Stop'

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$UpstreamUrlPattern = '^(https://github\.com/gorhill/uBlock(?:\.git)?|git@github\.com:gorhill/uBlock\.git)$'
$ApiUrl = 'https://api.github.com/repos/gorhill/uBlock/releases/latest'
$BuildPath = Join-Path $RepoRoot 'dist\build\uBlock0.chromium'
$OutputPath = Join-Path $RepoRoot '..\..\outputs\Filterium-Phase-2-Chromium-MV2.zip'
$RemoteBranch = 'main'
$MergeStarted = $false
Set-Location -LiteralPath $RepoRoot

function Invoke-Git {
    param([Parameter(Mandatory = $true)][string[]] $GitArgs)
    $result = & git -C $RepoRoot @GitArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "git $($GitArgs -join ' ') failed:`n$($result -join "`n")"
    }
    return ,$result
}

function Invoke-CheckedCommand {
    param(
        [Parameter(Mandatory = $true)][string] $FilePath,
        [Parameter(Mandatory = $true)][string[]] $Arguments,
        [Parameter(Mandatory = $true)][string] $Label
    )
    Write-Host "`n== $Label =="
    & $FilePath @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Label failed with exit code $LASTEXITCODE."
    }
}

function Write-UpstreamRecord {
    param(
        [Parameter(Mandatory = $true)][string] $Tag,
        [Parameter(Mandatory = $true)][string] $Commit,
        [Parameter(Mandatory = $true)][string] $ReleaseDate,
        [Parameter(Mandatory = $true)][string] $SyncDate
    )
    $path = Join-Path $RepoRoot 'UPSTREAM.md'
    $contents = Get-Content -LiteralPath $path -Raw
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
    if (-not [regex]::IsMatch($contents, $pattern)) {
        throw 'UPSTREAM.md is missing the managed baseline markers; refusing to rewrite it.'
    }
    $updated = [regex]::Replace($contents, $pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $block.TrimEnd() }, 1)
    Set-Content -LiteralPath $path -Value $updated -NoNewline -Encoding UTF8
}

function Write-ProjectStatus {
    param(
        [Parameter(Mandatory = $true)][string] $Tag,
        [Parameter(Mandatory = $true)][string] $Commit
    )
    $path = Join-Path $RepoRoot 'PROJECT_STATUS.md'
    $contents = Get-Content -LiteralPath $path -Raw
    $block = @"
<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->
- Upstream base: uBlock Origin $Tag, stable tag ``$Tag``.
- Exact upstream commit: ``$Commit``.
<!-- END FILTERIUM UPSTREAM BASELINE -->
"@
    $pattern = '(?s)<!-- BEGIN FILTERIUM UPSTREAM BASELINE -->.*?<!-- END FILTERIUM UPSTREAM BASELINE -->'
    if (-not [regex]::IsMatch($contents, $pattern)) {
        throw 'PROJECT_STATUS.md is missing the managed baseline markers; refusing to rewrite it.'
    }
    $updated = [regex]::Replace($contents, $pattern, [System.Text.RegularExpressions.MatchEvaluator]{ param($match) $block.TrimEnd() }, 1)
    Set-Content -LiteralPath $path -Value $updated -NoNewline -Encoding UTF8
}

function Add-ChangelogEntry {
    param(
        [Parameter(Mandatory = $true)][string] $Tag,
        [Parameter(Mandatory = $true)][string] $Commit,
        [Parameter(Mandatory = $true)][string] $ReleaseDate
    )
    $path = Join-Path $RepoRoot 'CHANGELOG.md'
    $contents = Get-Content -LiteralPath $path -Raw
    $header = '# Filterium changes'
    if (-not $contents.StartsWith($header)) {
        throw 'CHANGELOG.md has an unexpected format; refusing to insert an update entry.'
    }
    $entry = @"

## Stable upstream update — $Tag ($ReleaseDate)

- Merged the official stable uBlock Origin release tag ``$Tag`` (commit ``$Commit``).
- Confirmed the source remains a full Chromium Manifest V2 build.
- Updated ``UPSTREAM.md`` with the stable tag, commit, release date, and synchronization date.
- Rebuilt and packaged the Chromium extension as ``Filterium-Phase-2-Chromium-MV2.zip``.

"@
    $updated = $header + $entry + $contents.Substring($header.Length).TrimStart("`r", "`n")
    Set-Content -LiteralPath $path -Value $updated -NoNewline -Encoding UTF8
}

try {
    $branch = (Invoke-Git @('branch', '--show-current') | Select-Object -First 1).Trim()
    if ($branch -notin @('filterium/stable', 'main')) {
        throw "Current branch is '$branch'; switch to filterium/stable or main before updating."
    }

    $dirty = Invoke-Git @('status', '--porcelain', '--untracked-files=all')
    if (($dirty -join '').Trim().Length -ne 0) {
        throw "The working tree has local changes. Commit or save them before running the updater:`n$($dirty -join "`n")"
    }

    $upstreamUrl = (Invoke-Git @('remote', 'get-url', 'upstream') | Select-Object -First 1).Trim()
    if ($upstreamUrl -notmatch $UpstreamUrlPattern) {
        throw "The 'upstream' remote must point to the official gorhill/uBlock repository. Found: $upstreamUrl"
    }

    $originUrl = (Invoke-Git @('remote', 'get-url', 'origin') | Select-Object -First 1).Trim()
    if ($originUrl -match $UpstreamUrlPattern) {
        throw "The 'origin' remote still points to upstream. Set origin to the Filterium GitHub fork before using this updater."
    }

    $currentTagLine = Select-String -LiteralPath (Join-Path $RepoRoot 'UPSTREAM.md') -Pattern '^- Stable tag: `([^`]+)`$' | Select-Object -First 1
    if ($null -eq $currentTagLine) { throw 'Could not read the current stable tag from UPSTREAM.md.' }
    $currentTag = $currentTagLine.Matches[0].Groups[1].Value
    if ($currentTag -notmatch '^\d+\.\d+\.\d+$') { throw "Recorded upstream tag '$currentTag' is not a stable release version." }

    Write-Host "Current Filterium stable baseline: $currentTag"
    Write-Host 'Checking the official latest stable release record...'
    $release = Invoke-RestMethod -Uri $ApiUrl -Method Get -Headers @{
        Accept = 'application/vnd.github+json'
        'User-Agent' = 'Filterium-Stable-Updater'
    } -TimeoutSec 30
    if ($release.draft -or $release.prerelease) { throw 'The official release API returned a draft or pre-release; refusing to use it.' }

    $latestTag = [string]$release.tag_name
    if ($latestTag -notmatch '^\d+\.\d+\.\d+$') { throw "Latest release tag '$latestTag' is not a stable version tag." }
    if ([version]$latestTag -lt [version]$currentTag) { throw "Latest verified release $latestTag is older than current baseline $currentTag; refusing to downgrade." }

    Invoke-Git @('fetch', '--no-tags', 'upstream', "refs/tags/${latestTag}:refs/tags/${latestTag}") | Out-Null
    $manifestLines = Invoke-Git @('show', "${latestTag}:platform/chromium/manifest.json")
    $manifestText = $manifestLines -join "`n"
    $manifest = $manifestText | ConvertFrom-Json
    if ([int]$manifest.manifest_version -ne 2 -or [string]::IsNullOrWhiteSpace([string]$manifest.background.page)) {
        throw "Tag $latestTag is not the full Chromium Manifest V2 implementation with a background page."
    }
    $latestCommit = (Invoke-Git @('rev-parse', "${latestTag}^{commit}") | Select-Object -First 1).Trim()
    $releaseDate = ([datetime]$release.published_at).ToUniversalTime().ToString('yyyy-MM-dd')
    $syncDate = (Get-Date).ToUniversalTime().ToString('yyyy-MM-dd')
    Write-Host "Verified stable release $latestTag, commit $latestCommit, published $releaseDate."

    if ($latestTag -ne $currentTag) {
        $currentStableRef = "refs/tags/$currentTag"
        Invoke-Git @('merge-base', '--is-ancestor', $currentStableRef, 'HEAD') | Out-Null
        $backupBranch = 'filterium/pre-update/' + (Get-Date).ToUniversalTime().ToString('yyyyMMdd-HHmmss')
        Invoke-Git @('branch', $backupBranch) | Out-Null
        Write-Host "Saved a local safety branch: $backupBranch"

        $mergeResult = & git -C $RepoRoot merge --no-ff --no-commit $latestTag 2>&1
        if ($LASTEXITCODE -ne 0) {
            $conflicts = & git -C $RepoRoot diff --name-only --diff-filter=U 2>&1
            & git -C $RepoRoot merge --abort 2>&1 | Out-Null
            throw "Could not merge stable tag $latestTag cleanly. The merge was aborted and the safety branch remains. Conflicting paths:`n$($conflicts -join "`n")`n$($mergeResult -join "`n")"
        }
        $MergeStarted = $true

        Write-UpstreamRecord -Tag $latestTag -Commit $latestCommit -ReleaseDate $releaseDate -SyncDate $syncDate
        Write-ProjectStatus -Tag $latestTag -Commit $latestCommit
        Add-ChangelogEntry -Tag $latestTag -Commit $latestCommit -ReleaseDate $releaseDate
    }
    else {
        Write-Host "Filterium already uses stable tag $currentTag."
    }

    $gitBash = Join-Path $env:ProgramFiles 'Git\bin\bash.exe'
    if (-not (Test-Path -LiteralPath $gitBash)) {
        $bash = Get-Command bash.exe -ErrorAction SilentlyContinue
        if ($null -eq $bash) { throw 'GNU Bash was not found; install Git for Windows or add bash.exe to PATH.' }
        $gitBash = $bash.Source
    }

    Invoke-CheckedCommand -FilePath $gitBash -Arguments @('tools/make-chromium.sh') -Label 'Chromium MV2 build'
    Invoke-CheckedCommand -FilePath 'npx.cmd' -Arguments @('eslint', 'src/js/popup-filterium.js', 'src/js/popup-router.js', 'src/js/messaging.js', 'src/js/background.js') -Label 'Popup and messaging lint'
    Invoke-CheckedCommand -FilePath 'node.exe' -Arguments @('--check', 'src/js/popup-filterium.js') -Label 'Modern popup syntax check'
    Invoke-CheckedCommand -FilePath 'node.exe' -Arguments @('--check', 'src/js/popup-router.js') -Label 'Popup router syntax check'

    if (-not (Test-Path -LiteralPath (Join-Path $BuildPath 'manifest.json'))) { throw "Build output is missing: $BuildPath" }
    $builtManifest = Get-Content -LiteralPath (Join-Path $BuildPath 'manifest.json') -Raw | ConvertFrom-Json
    if ([int]$builtManifest.manifest_version -ne 2 -or [string]$builtManifest.name -ne 'Filterium') {
        throw 'Build output is not the expected Filterium Chromium Manifest V2 extension.'
    }

    $outputDirectory = Split-Path -Parent $OutputPath
    New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null
    $tempZip = Join-Path $outputDirectory ('Filterium-update-' + [guid]::NewGuid().ToString('N') + '.zip')
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::CreateFromDirectory($BuildPath, $tempZip, [System.IO.Compression.CompressionLevel]::Optimal, $false)
    Move-Item -LiteralPath $tempZip -Destination $OutputPath -Force
    Write-Host "Created installable ZIP: $OutputPath"

    if ($MergeStarted) {
        Invoke-Git @('add', '--', 'UPSTREAM.md', 'CHANGELOG.md') | Out-Null
        Invoke-Git @('commit', '-m', "Merge upstream stable uBlock Origin $latestTag into Filterium") | Out-Null
        $MergeStarted = $false
    }

    Invoke-Git @('push', 'origin', "${branch}:$RemoteBranch") | Out-Null
    Write-Host "Pushed branch $branch to origin/$RemoteBranch."
    Write-Host 'Update finished successfully.'
}
catch {
    if ($MergeStarted) {
        & git -C $RepoRoot merge --abort 2>&1 | Out-Null
    }
    Write-Error $_
    exit 1
}
