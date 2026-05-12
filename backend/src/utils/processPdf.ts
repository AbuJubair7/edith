import { extractText, getDocumentProxy } from "unpdf";
import ollama from "ollama";
import { DocumentChunk } from "../interfaces/ollama.interface.js";

export let documentStore: DocumentChunk[] = []; // vector database

export const processPdf = async (buffer: Buffer) => {
  // Use unpdf to parse the PDF document from the buffer
  const doc = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(doc);
  
  // extractText returns an array of strings (one per page)
  const data = Array.isArray(text) ? text.join("\n") : text;
  
  const chunkSize = 1000;
  const overlap = 200;
  const chunks: string[] = [];

  for (let i = 0; i < data.length; i += (chunkSize - overlap)) {
    chunks.push(data.substring(i, i + chunkSize));
  }
  documentStore = [];

  for (const chunk of chunks) {
    const response = await ollama.embeddings({ model: "nomic-embed-text", prompt: chunk });
    documentStore.push({ text: chunk, embedding: response.embedding });
  }
  
  return chunks.length;
};