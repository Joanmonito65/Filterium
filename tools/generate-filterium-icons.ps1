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
        $graphics.ScaleTransform($scale, $scale)

        if ( $Variant -eq 'off' ) {
            $background = [System.Drawing.ColorTranslator]::FromHtml('#202829')
            $shield = [System.Drawing.ColorTranslator]::FromHtml('#758480')
            $inset = [System.Drawing.ColorTranslator]::FromHtml('#30393A')
            $letter = [System.Drawing.ColorTranslator]::FromHtml('#E6EEEC')
        } else {
            $background = [System.Drawing.ColorTranslator]::FromHtml('#172526')
            $shield = [System.Drawing.ColorTranslator]::FromHtml('#35C7B2')
            $inset = [System.Drawing.ColorTranslator]::FromHtml('#1B3838')
            $letter = [System.Drawing.ColorTranslator]::FromHtml('#E8FFFB')
        }

        $backgroundBrush = [System.Drawing.SolidBrush]::new($background)
        $shieldBrush = [System.Drawing.SolidBrush]::new($shield)
        $insetBrush = [System.Drawing.SolidBrush]::new($inset)
        $letterBrush = [System.Drawing.SolidBrush]::new($letter)
        $graphics.FillPath($backgroundBrush, $backgroundPath)

        $shieldPoints = [System.Drawing.PointF[]]@(
            [System.Drawing.PointF]::new(32, 8),
            [System.Drawing.PointF]::new(50, 15),
            [System.Drawing.PointF]::new(50, 30),
            [System.Drawing.PointF]::new(45, 42),
            [System.Drawing.PointF]::new(32, 57),
            [System.Drawing.PointF]::new(19, 42),
            [System.Drawing.PointF]::new(14, 30),
            [System.Drawing.PointF]::new(14, 15)
        )
        $insetPoints = [System.Drawing.PointF[]]@(
            [System.Drawing.PointF]::new(32, 14),
            [System.Drawing.PointF]::new(44, 19),
            [System.Drawing.PointF]::new(44, 30),
            [System.Drawing.PointF]::new(40, 39),
            [System.Drawing.PointF]::new(32, 48),
            [System.Drawing.PointF]::new(24, 39),
            [System.Drawing.PointF]::new(20, 30),
            [System.Drawing.PointF]::new(20, 19)
        )
        $shieldPath.AddPolygon($shieldPoints)
        $insetPath.AddPolygon($insetPoints)
        $graphics.FillPath($shieldBrush, $shieldPath)
        $graphics.FillPath($insetBrush, $insetPath)

        $graphics.FillRectangle($letterBrush, 23, 22, 20, 5)
        $graphics.FillRectangle($letterBrush, 23, 31, 14, 5)
        $graphics.FillRectangle($letterBrush, 23, 31, 5, 17)

        if ( $Variant -eq 'loading' ) {
            $loadingBrush = [System.Drawing.SolidBrush]::new(
                [System.Drawing.ColorTranslator]::FromHtml('#FFC857')
            )
            $graphics.FillEllipse($loadingBrush, 44, 12, 8, 8)
            $loadingBrush.Dispose()
        }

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
