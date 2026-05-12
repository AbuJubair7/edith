import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: `
    You are a strict data extraction tool. 
    Analyze the provided text and extract the user's name, email, and phone number.
    You must respond ONLY with valid JSON. 
    Do not include any conversational text or formatting.
    `,
  generationConfig: {
    responseMimeType: "application/json",
  },
});

export const getExtractedData = async (rawData: string) => {
  const result = await model.generateContent(rawData);
  const aiText = result.response.text();
  return aiText || "No response text from AI";
};
