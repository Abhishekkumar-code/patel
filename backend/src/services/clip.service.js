import sharp from "sharp";
import {
  AutoProcessor,
  CLIPVisionModelWithProjection,
  RawImage,
  env,
} from "@huggingface/transformers";

sharp.cache(false);
sharp.concurrency(1);
env.cacheDir = "/tmp/models";

const MODEL_ID = "Xenova/clip-vit-base-patch32";
const MAX_REGIONS = 5;

const mb = () => Math.round(process.memoryUsage().rss / 1024 / 1024) + " MB";

let processorPromise = null;
let modelPromise = null;

async function getClip() {
  if (!processorPromise) {
    processorPromise = AutoProcessor.from_pretrained(MODEL_ID);
  }
  if (!modelPromise) {
    modelPromise = CLIPVisionModelWithProjection.from_pretrained(MODEL_ID, {
      dtype: "q8",
      session_options: {
        graphOptimizationLevel: "disabled",
        enableCpuMemArena: false,
        enableMemPattern: false,
        intraOpNumThreads: 1,
        interOpNumThreads: 1,
      },
    });
  }
  const [processor, model] = await Promise.all([processorPromise, modelPromise]);
  return { processor, model };
}


export async function warmup() {
  console.log("before model load:", mb());
  await getClip();
  console.log("CLIP ready:", mb());
}


let chain = Promise.resolve();
function runExclusive(fn) {
  const p = chain.then(fn);
  chain = p.catch(() => {});
  return p;
}

function normalize(vec) {
  let sum = 0;
  for (let i = 0; i < vec.length; i++) {
    sum += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sum) || 1;
  const out = new Array(vec.length);
  for (let i = 0; i < vec.length; i++) {
    out[i] = vec[i] / norm;
  }
  return out;
}


async function decodeToRawImage(buffer, maxSide) {
  const { data, info } = await sharp(buffer)
    .rotate()
    .resize({
      width: maxSide,
      height: maxSide,
      fit: "inside",
      withoutEnlargement: true,
    })
    .removeAlpha()
    .toColourspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });

  return new RawImage(new Uint8ClampedArray(data), info.width, info.height, info.channels);
}

export function embedRawImage(image) {
  return runExclusive(async () => {
    const { processor, model } = await getClip();
    const inputs = await processor(image);
    const { image_embeds } = await model(inputs);
    return normalize(Array.from(image_embeds.data));
  });
}

export async function embedBuffer(buffer) {
  const image = await decodeToRawImage(buffer, 1024);
  return embedRawImage(image);
}

function getLuminance(data, idx, channels) {
  if (channels === 1) return data[idx];
  return 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
}

function cropRawImage(image, x1, y1, x2, y2) {
  const w = x2 - x1;
  const h = y2 - y1;
  const ch = image.channels;
  const out = new Uint8ClampedArray(w * h * ch);

  for (let y = 0; y < h; y++) {
    const srcStart = ((y1 + y) * image.width + x1) * ch;
    const dstStart = y * w * ch;
    out.set(image.data.subarray(srcStart, srcStart + w * ch), dstStart);
  }

  return new RawImage(out, w, h, ch);
}

export async function extractCodeRegions(buffer) {
  const image = await decodeToRawImage(buffer, 900);

  const { width, height, channels, data } = image;

  const gray = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      gray[rowOffset + x] = getLuminance(data, (rowOffset + x) * channels, channels);
    }
  }

  const blockSize = Math.max(24, Math.floor(Math.min(width, height) / 18));
  const cols = Math.ceil(width / blockSize);
  const rows = Math.ceil(height / blockSize);
  const blockMax = new Float32Array(rows * cols);

  for (let y = 0; y < height; y++) {
    const by = Math.floor(y / blockSize);
    const rowOffset = y * width;
    for (let x = 0; x < width; x++) {
      const bx = Math.floor(x / blockSize);
      const idx = by * cols + bx;
      const v = gray[rowOffset + x];
      if (v > blockMax[idx]) blockMax[idx] = v;
    }
  }

  const inkThreshold = 34;
  const inkMask = new Uint8Array(width * height);
  const minRowInk = Math.max(4, Math.floor(width * 0.01));
  const rowHasInk = new Uint8Array(height);

  for (let y = 0; y < height; y++) {
    const by = Math.floor(y / blockSize);
    const rowOffset = y * width;
    let count = 0;
    for (let x = 0; x < width; x++) {
      const bx = Math.floor(x / blockSize);
      const localPaper = blockMax[by * cols + bx];
      if (localPaper - gray[rowOffset + x] > inkThreshold) {
        inkMask[rowOffset + x] = 1;
        count++;
      }
    }
    if (count >= minRowInk) {
      rowHasInk[y] = 1;
    }
  }

  const maxGap = Math.max(10, Math.floor(height * 0.025));
  const minBandHeight = Math.max(16, Math.floor(height * 0.025));
  const bands = [];
  let inBand = false;
  let bandStart = 0;
  let lastInkY = 0;

  for (let y = 0; y < height; y++) {
    if (rowHasInk[y]) {
      if (!inBand) {
        inBand = true;
        bandStart = y;
      }
      lastInkY = y;
    } else if (inBand && y - lastInkY > maxGap) {
      if (lastInkY - bandStart >= minBandHeight) {
        bands.push([bandStart, lastInkY]);
      }
      inBand = false;
    }
  }
  if (inBand && lastInkY - bandStart >= minBandHeight) {
    bands.push([bandStart, lastInkY]);
  }

  if (bands.length === 0) {
    return [image];
  }

  const regions = [];
  for (const [y1, y2] of bands) {
    let minX = width;
    let maxX = 0;

    for (let y = y1; y <= y2; y++) {
      const rowOffset = y * width;
      for (let x = 0; x < width; x++) {
        if (inkMask[rowOffset + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
        }
      }
    }

    if (maxX <= minX || maxX - minX < Math.max(20, Math.floor(width * 0.08))) {
      continue;
    }

    const boxH = y2 - y1 + 1;
    const boxW = maxX - minX + 1;
    const padY = Math.max(14, Math.floor(boxH * 0.35));
    const padX = Math.max(14, Math.floor(boxW * 0.08));

    const cx1 = Math.max(0, minX - padX);
    const cy1 = Math.max(0, y1 - padY);
    const cx2 = Math.min(width, maxX + padX + 1);
    const cy2 = Math.min(height, y2 + padY + 1);

    regions.push(cropRawImage(image, cx1, cy1, cx2, cy2));
    if (regions.length >= MAX_REGIONS) break;
  }

  return regions.length > 0 ? regions : [image];
}