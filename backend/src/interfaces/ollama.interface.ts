export interface OllamaResponse {
  model: string;
  response: string;
  done: boolean;
}

export interface DocumentChunk {
  text: string;
  embedding: number[];
}