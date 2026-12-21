# Makes web-sized copies of the hobby pictures.
#
# The full-size originals live in originals/hobbies/<hobby> (kept out of public/, so they aren't
# shipped). Each JPEG or PNG is turned upright (phone photos often store their pixels sideways with
# an EXIF "rotate" tag), shrunk so its longest side is at most MaximumLongSidePixels, and saved as a
# JPEG to public/pictures/hobbies/<hobby> under the same name (a PNG's name ends in .jpg instead,
# and any see-through parts become white). Browsers shrink a huge image to a small
# box with a rough filter that turns fine detail into grain; shrinking it here first, with a
# high-quality filter, keeps the pictures clean and the files small.
#
# Run again after adding pictures:  powershell -File scripts/resize-hobby-pictures.ps1

param(
  [string]$SourceRoot = "$PSScriptRoot/../originals/hobbies",
  [string]$OutputRoot = "$PSScriptRoot/../public/pictures/hobbies",
  [int]$MaximumLongSidePixels = 1600,
  [int]$JpegQuality = 85
)
$SourceRoot = (Resolve-Path $SourceRoot).Path

Add-Type -AssemblyName System.Drawing

$ExifOrientationTag = 0x0112
# EXIF orientation value -> the turn that makes the picture upright
$RotationForOrientation = @{
  2 = [System.Drawing.RotateFlipType]::RotateNoneFlipX
  3 = [System.Drawing.RotateFlipType]::Rotate180FlipNone
  4 = [System.Drawing.RotateFlipType]::Rotate180FlipX
  5 = [System.Drawing.RotateFlipType]::Rotate90FlipX
  6 = [System.Drawing.RotateFlipType]::Rotate90FlipNone
  7 = [System.Drawing.RotateFlipType]::Rotate270FlipX
  8 = [System.Drawing.RotateFlipType]::Rotate270FlipNone
}

$jpegEncoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq "image/jpeg" }
$encoderParameters = New-Object System.Drawing.Imaging.EncoderParameters 1
$encoderParameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]$JpegQuality)

foreach ($sourceFile in Get-ChildItem $SourceRoot -Include *.jpg, *.jpeg, *.png -File -Recurse) {
  # the same hobby folder under the output root, always as a JPEG
  $relativePath = [System.IO.Path]::ChangeExtension($sourceFile.FullName.Substring($SourceRoot.Length).TrimStart("\", "/"), ".jpg")
  $outputPath = Join-Path $OutputRoot $relativePath
  New-Item -ItemType Directory -Force (Split-Path $outputPath) | Out-Null
  $sourceImage = [System.Drawing.Image]::FromFile($sourceFile.FullName)
  try {
    if ($sourceImage.PropertyIdList -contains $ExifOrientationTag) {
      $orientation = [int]$sourceImage.GetPropertyItem($ExifOrientationTag).Value[0]
      if ($RotationForOrientation.ContainsKey($orientation)) { $sourceImage.RotateFlip($RotationForOrientation[$orientation]) }
    }

    $scale = [Math]::Min(1.0, $MaximumLongSidePixels / [Math]::Max($sourceImage.Width, $sourceImage.Height))
    $outputWidth = [int][Math]::Round($sourceImage.Width * $scale)
    $outputHeight = [int][Math]::Round($sourceImage.Height * $scale)

    # a fresh bitmap carries no EXIF, so no orientation tag can turn it again
    $outputImage = New-Object System.Drawing.Bitmap $outputWidth, $outputHeight
    $graphics = [System.Drawing.Graphics]::FromImage($outputImage)
    try {
      $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
      $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
      $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
      $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
      $graphics.Clear([System.Drawing.Color]::White) # a JPEG can't be see-through: a PNG's clear parts become white
      $graphics.DrawImage($sourceImage, 0, 0, $outputWidth, $outputHeight)
      $outputImage.Save($outputPath, $jpegEncoder, $encoderParameters)
      Write-Output ("{0}: {1}x{2}, {3:N0} KB" -f $relativePath, $outputWidth, $outputHeight, ((Get-Item $outputPath).Length / 1KB))
    } finally {
      $graphics.Dispose()
      $outputImage.Dispose()
    }
  } finally {
    $sourceImage.Dispose()
  }
}
