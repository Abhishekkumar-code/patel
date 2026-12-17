import { Pinecone } from "@pinecone-database/pinecone";

function getClient() {
  const apiKey = process.env.PINECONE_API_KEY;
  if (!apiKey) {
    throw new Error("PINECONE_API_KEY is missing in .env");
  }
  return new Pinecone({ apiKey });
}

export function getIndexName() {
  return process.env.PINECONE_INDEX || "doctor-codes";
}

export async function ensureIndex() {
  const pc = getClient();
  const indexName = getIndexName();
  const { indexes = [] } = await pc.listIndexes();
  const exists = indexes.some((idx) => idx.name === indexName);

  if (!exists) {
    await pc.createIndex({
      name: indexName,
      dimension: 512,
      metric: "cosine",
      spec: {
        serverless: {
          cloud: "aws",
          region: "us-east-1",
        },
      },
      waitUntilReady: true,
    });
  }

  return pc.index(indexName);
}

export function getIndex() {
  const pc = getClient();
  return pc.index(getIndexName());
}

export async function classify(vector, topK = 3) {
  const index = getIndex();
  let result;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      result = await index.query({
        vector,
        topK,
        includeMetadata: true,
      });
      break;
    } catch (err) {
      if (attempt === 2) throw err;
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  const matches = result.matches || [];
  if (matches.length === 0) {
    return { label: "unknown", confidence: 0, bestSimilarity: 0, matches: [] };
  }

  const scores = {};
  let totalScore = 0;

  for (const match of matches) {
    const label = match.metadata?.label || "unknown";
    const score = match.score || 0;
    scores[label] = (scores[label] || 0) + score;
    totalScore += score;
  }

  let bestLabel = "unknown";
  let bestLabelScore = -1;
  for (const [label, score] of Object.entries(scores)) {
    if (score > bestLabelScore) {
      bestLabelScore = score;
      bestLabel = label;
    }
  }

  const confidence = totalScore > 0 ? bestLabelScore / totalScore : 0;
  const bestSimilarity = matches
    .filter((m) => (m.metadata?.label || "unknown") === bestLabel)
    .reduce((max, m) => Math.max(max, m.score || 0), 0);

  return {
    label: bestLabel,
    confidence,
    bestSimilarity,
    matches,
  };
}
