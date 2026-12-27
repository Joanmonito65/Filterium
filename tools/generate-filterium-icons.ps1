param(
    [string] $OutputDirectory = (Join-Path $PSScriptRoot '..\src\img')
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

function New-RoundedPath {
    $path = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $path.AddArc(0, 0, 36, 36, 180, 90)
    $path.AddArc(28, 0, 36, 36, 270, 90)
    $path.AddArc(28, 28, 36, 36, 0, 90)
    $path.AddArc(0, 28, 36, 36, 90, 90)
    $path.CloseFigure()
    return $path
}

function New-FilteriumIcon {
    param(
        [Parameter(Mandatory)] [int] $Size,
        [Parameter(Mandatory)] [ValidateSet('normal', 'off', 'loading')] [string] $Variant
    )

    $scale = 4
    $bitmap = [System.Drawing.Bitmap]::new(
        $Size * $scale,
        $Size * $scale,
        [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
    )
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $scaled = [System.Drawing.Bitmap]::new(
        $Size,
        $Size,
        [System.Drawing.Imaging.PixelFormat]::Format32bppArgb
    )
    $scaledGraphics = [System.Drawing.Graphics]::FromImage($scaled)
    $backgroundPath = New-RoundedPath
    $shieldPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
    $insetPath = [System.Drawing.Drawing2D.GraphicsPath]::new()

    try {
        $graphics.Clear([System.Drawing.Color]::Transparent)
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        # SVG paths below use a 64 by 64 viewBox. Scale the design to the
        # requested icon size, then apply the 4x supersampling factor.
        $designScale = ($Size * $scale) / 64.0
        $graphics.ScaleTransform($designScale, $designScale)

        # All toolbar states use the exact README mark. Protection state is
        # communicated by the existing badge/title, not by recoloring the logo.
        $background = [System.Drawing.ColorTranslator]::FromHtml('#172526')
        $shield = [System.Drawing.ColorTranslator]::FromHtml('#35C7B2')
        $inset = [System.Drawing.ColorTranslator]::FromHtml('#1B3838')
        $letter = [System.Drawing.ColorTranslator]::FromHtml('#E8FFFB')

        $backgroundBrush = [System.Drawing.SolidBrush]::new($background)
        $shieldBrush = [System.Drawing.SolidBrush]::new($shield)
        $insetBrush = [System.Drawing.SolidBrush]::new($inset)
        $letterBrush = [System.Drawing.SolidBrush]::new($letter)
        $graphics.FillPath($backgroundBrush, $backgroundPath)

        # Match the canonical Filterium mark in src/img/filterium-mark.svg.
        $shieldPath.StartFigure()
        $shieldPath.AddLine(
            [System.Drawing.PointF]::new(32, 8),
            [System.Drawing.PointF]::new(50, 15)
        )
        $shieldPath.AddLine(
            [System.Drawing.PointF]::new(50, 15),
            [System.Drawing.PointF]::new(50, 30)
        )
        $shieldPath.AddBezier(
            [System.Drawing.PointF]::new(50, 30),
            [System.Drawing.PointF]::new(50, 42),
            [System.Drawing.PointF]::new(43, 51),
            [System.Drawing.PointF]::new(32, 57)
        )
        $shieldPath.AddBezier(
            [System.Drawing.PointF]::new(32, 57),
            [System.Drawing.PointF]::new(21, 51),
            [System.Drawing.PointF]::new(14, 42),
            [System.Drawing.PointF]::new(14, 30)
        )
        $shieldPath.AddLine(
            [System.Drawing.PointF]::new(14, 30),
            [System.Drawing.PointF]::new(14, 15)
        )
        $shieldPath.CloseFigure()

        $insetPath.StartFigure()
        $insetPath.AddLine(
            [System.Drawing.PointF]::new(32, 14),
            [System.Drawing.PointF]::new(44, 19)
        )
        $insetPath.AddLine(
            [System.Drawing.PointF]::new(44, 19),
            [System.Drawing.PointF]::new(44, 30)
        )
        $insetPath.AddBezier(
            [System.Drawing.PointF]::new(44, 30),
            [System.Drawing.PointF]::new(44, 38),
            [System.Drawing.PointF]::new(39.5, 44),
            [System.Drawing.PointF]::new(32, 48)
        )
        $insetPath.AddBezier(
            [System.Drawing.PointF]::new(32, 48),
            [System.Drawing.PointF]::new(24.5, 44),
            [System.Drawing.PointF]::new(20, 38),
            [System.Drawing.PointF]::new(20, 30)
        )
        $insetPath.AddLine(
            [System.Drawing.PointF]::new(20, 30),
            [System.Drawing.PointF]::new(20, 19)
        )
        $insetPath.CloseFigure()
        $graphics.FillPath($shieldBrush, $shieldPath)
        $graphics.FillPath($insetBrush, $insetPath)

        $letterPoints = [System.Drawing.PointF[]]@(
            [System.Drawing.PointF]::new(23, 22),
            [System.Drawing.PointF]::new(43, 22),
            [System.Drawing.PointF]::new(43, 27),
            [System.Drawing.PointF]::new(28, 27),
            [System.Drawing.PointF]::new(28, 33),
            [System.Drawing.PointF]::new(41, 33),
            [System.Drawing.PointF]::new(41, 38),
            [System.Drawing.PointF]::new(28, 38),
            [System.Drawing.PointF]::new(28, 48),
            [System.Drawing.PointF]::new(23, 48)
        )
        $letterPath = [System.Drawing.Drawing2D.GraphicsPath]::new()
        $letterPath.AddPolygon($letterPoints)
        $graphics.FillPath($letterBrush, $letterPath)

        $graphics.ResetTransform()
        $scaledGraphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $scaledGraphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $scaledGraphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
        $scaledGraphics.DrawImage($bitmap, 0, 0, $Size, $Size)

        $suffix = if ( $Variant -eq 'normal' ) { '' } else { "-$Variant" }
        $targetPath = Join-Path $OutputDirectory "filterium_$Size$suffix.png"
        $scaled.Save($targetPath, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $backgroundPath.Dispose()
        $shieldPath.Dispose()
        $insetPath.Dispose()
        if ( $letterPath ) { $letterPath.Dispose() }
        $scaledGraphics.Dispose()
        $graphics.Dispose()
        $bitmap.Dispose()
        $scaled.Dispose()
        if ( $backgroundBrush ) { $backgroundBrush.Dispose() }
        if ( $shieldBrush ) { $shieldBrush.Dispose() }
        if ( $insetBrush ) { $insetBrush.Dispose() }
        if ( $letterBrush ) { $letterBrush.Dispose() }
    }
}

if ( -not (Test-Path -LiteralPath $OutputDirectory -PathType Container) ) {
    throw "Icon output directory not found: $OutputDirectory"
}

foreach ( $size in @(16, 32, 64) ) {
    foreach ( $variant in @('normal', 'off', 'loading') ) {
        New-FilteriumIcon -Size $size -Variant $variant
    }
}
New-FilteriumIcon -Size 128 -Variant normal

Write-Output 'Generated Filterium toolbar and extension icons.'
