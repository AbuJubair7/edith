import { documentStore } from "../utils/processPdf.js";
import ollama from "ollama";
import cosineSimilarity from "../utils/cosineSimilarity.js";

export const findRelevantContext = async (question: string) => {
  if (documentStore.length === 0) return "";

  // Convert user question to embedding
  const response = await ollama.embeddings({ model: "nomic-embed-text", prompt: question });
  const questionEmbedding = response.embedding;

  // Find the most relevant chunks
  const scoredChunks = documentStore.map(doc => ({
    text: doc.text,
    score: cosineSimilarity(questionEmbedding, doc.embedding)
  }));

  // Sort highest scores first and grab top 2
  scoredChunks.sort((a, b) => b.score - a.score);
  const topChunks = scoredChunks.slice(0, 2).map(c => c.text);

  return topChunks.join("\n\n");
};