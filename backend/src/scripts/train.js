import "dotenv/config";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { embedBuffer } from "../services/clip.service.js";
import { classify, ensureIndex } from "../services/pinecone.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, "../../data");
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const isFinal = process.argv.includes("--final");

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadDataset() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    return [];
  }

  const folders = fs
    .readdirSync(DATA_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  const items = [];
  for (const label of folders) {
    const folderPath = path.join(DATA_DIR, label);
    const files = fs
      .readdirSync(folderPath)
      .filter((f) => ALLOWED_EXT.has(path.extname(f).toLowerCase()))
      .sort();

    files.forEach((file, idx) => {
      items.push({
        label,
        file,
        fullPath: path.join(folderPath, file),
        isTrain: isFinal ? true : idx < 10,
      });
    });
  }

  return items;
}

async function run() {
  const dataset = loadDataset();
  if (dataset.length === 0) {
    console.log("No images found in backend/data/. Add labelled folders first.");
    process.exit(0);
  }

  const index = await ensureIndex();
  const trainItems = dataset.filter((d) => d.isTrain);
  const testItems = dataset.filter((d) => !d.isTrain);

  console.log(
    `Mode: ${isFinal ? "FINAL" : "TEST"} | Train: ${trainItems.length} | Test: ${testItems.length}`
  );

  try {
    await index.deleteAll();
  } catch {
  }

  const vectors = [];
  for (const item of trainItems) {
    const buffer = fs.readFileSync(item.fullPath);
    const values = await embedBuffer(buffer);
    vectors.push({
      id: `${item.label}_${item.file}`,
      values,
      metadata: {
        label: item.label,
        file: item.file,
      },
    });
  }

  const batchSize = 50;
  for (let i = 0; i < vectors.length; i += batchSize) {
    await index.upsert({ records: vectors.slice(i, i + batchSize) });
  }

  console.log(`Uploaded ${vectors.length} vectors to Pinecone.`);

  if (isFinal || testItems.length === 0) {
    console.log("Training complete.");
    return;
  }

  console.log("Waiting 15s for Pinecone indexing...");
  await sleep(15000);

  let correct = 0;
  const wrong = [];

  for (const item of testItems) {
    const buffer = fs.readFileSync(item.fullPath);
    const values = await embedBuffer(buffer);
    const res = await classify(values, 3);
    if (res.label === item.label) {
      correct++;
    } else {
      wrong.push(`${item.label}/${item.file} -> ${res.label}`);
    }
  }

  const pct = ((correct / testItems.length) * 100).toFixed(1);
  console.log(`Accuracy: ${correct}/${testItems.length} = ${pct}%`);
  if (wrong.length > 0) {
    console.log("Mismatches:");
    wrong.forEach((w) => console.log(" -", w));
  }
}

run().catch((err) => {
  console.error("Training failed:", err.message);
  process.exit(1);
});
