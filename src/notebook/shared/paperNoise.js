// One shared paper-grain tile, used as a background on every page.
import { PAPER_NOISE } from "../constants";

let noiseTile;

function createPaperNoiseTile() {
  if (noiseTile) return noiseTile;
  noiseTile = document.createElement("canvas");
  noiseTile.width = noiseTile.height = PAPER_NOISE.tileSizePx;
  const context = noiseTile.getContext("2d");
  const imageData = context.createImageData(PAPER_NOISE.tileSizePx, PAPER_NOISE.tileSizePx);
  let seed = PAPER_NOISE.seed;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647; // Park–Miller generator
  for (let byteIndex = 0; byteIndex < imageData.data.length; byteIndex += 4) {
    const brightness = PAPER_NOISE.minimumBrightness + random() * PAPER_NOISE.brightnessRange;
    imageData.data[byteIndex] = brightness;
    imageData.data[byteIndex + 1] = brightness * PAPER_NOISE.greenTint;
    imageData.data[byteIndex + 2] = brightness * PAPER_NOISE.blueTint;
    imageData.data[byteIndex + 3] = random() * PAPER_NOISE.maximumAlpha;
  }
  context.putImageData(imageData, 0, 0);
  return noiseTile;
}

let noiseDataUrl;
export const paperNoiseUrl = () => (noiseDataUrl ??= createPaperNoiseTile().toDataURL());
