import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { classify, ensureIndex } from "../services/pinecone.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MEDICINES_PATH = path.resolve(__dirname, "../../medicines.json");

const loadClip = () => import("../services/clip.service.js");

const mb = () => Math.round(process.memoryUsage().rss / 1024 / 1024) + " MB";

function loadMedicines() {
  if (!fs.existsSync(MEDICINES_PATH)) {
    return {};
  }
  return JSON.parse(fs.readFileSync(MEDICINES_PATH, "utf-8"));
}

function formatPrediction(result, medicines, minScore) {
  const { label, confidence, bestSimilarity } = result;

  if (confidence < 0.7 || bestSimilarity < minScore) {
    return {
      status: "uncertain",
      message: "Not sure, please confirm with the doctor or medical store",
      label,
      confidence,
      bestSimilarity,
    };
  }

  const medicine = medicines[label] || null;
  if (!medicine) {
    return {
      status: "uncertain",
      message: "Medicine details not found",
      label,
      confidence,
      bestSimilarity,
    };
  }

  return {
    status: "matched",
    label,
    confidence,
    bestSimilarity,
    medicine,
  };
}

export async function uploadimage(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Image file is required",
      });
    }

    console.log("upload start:", mb(), "file size:", req.file.size);

    const { embedRawImage, extractCodeRegions } = await loadClip();
    console.log("clip module loaded:", mb());

    const minScore = Number(process.env.MIN_SCORE || 0.85);
    const medicines = loadMedicines();
    const regions = await extractCodeRegions(req.file.buffer);
    console.log("regions:", regions.length, mb());

    const results = [];

    for (const region of regions) {
      const vector = await embedRawImage(region);
      console.log("embedded:", mb());
      const classified = await classify(vector, 3);
      results.push(formatPrediction(classified, medicines, minScore));
    }

    const first = results[0] || {
      status: "uncertain",
      message: "No prescription code detected",
    };

    return res.status(200).json({
      ...first,
      count: results.length,
      results,
    });
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    return res.status(500).json({
      message: err.message || "Failed to analyze prescription image",
    });
  }
}

export async function trainimages(req, res) {
  try {
    const label = req.body?.label?.trim().toLowerCase();
    const files = req.files || [];

    if (!label) {
      return res.status(400).json({
        message: "label is required",
      });
    }

    if (files.length === 0) {
      return res.status(400).json({
        message: "At least one image file is required",
      });
    }

    const { embedBuffer } = await loadClip();
    const index = await ensureIndex();
    const vectors = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const values = await embedBuffer(file.buffer);
      vectors.push({
        id: `${label}_${Date.now()}_${i}`,
        values,
        metadata: {
          label,
          file: file.originalname,
        },
      });
    }

    const batchSize = 50;
    for (let i = 0; i < vectors.length; i += batchSize) {
      await index.upsert({ records: vectors.slice(i, i + batchSize) });
    }

    return res.status(201).json({
      message: "Training samples uploaded to Pinecone",
      label,
      count: vectors.length,
    });
  } catch (err) {
    console.error("TRAIN ERROR:", err);
    return res.status(500).json({
      message: err.message || "Failed to upload training samples",
    });
  }
}