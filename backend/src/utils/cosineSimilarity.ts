// Simple math to compare how similar two texts are
export default function cosineSimilarity(a: number[], b: number[]) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    const valA = a[i] ?? 0;
    const valB = b[i] ?? 0;
    dot += valA * valB;
    normA += valA ** 2;
    normB += valB ** 2;
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}