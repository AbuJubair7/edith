// Define the shape of the data going TO Gemini
export interface GeminiRequest {
  contents: {
    parts: { text: string }[];
  }[];
}

// Define the shape of the data coming FROM Gemini
export interface GeminiResponse {
  candidates: {
    content: {
      parts: { text: string }[];
    };
  }[];
}

// Define what we expect the user to send to OUR server
export interface ChatRequest {
  name: string,
  message: string;
}