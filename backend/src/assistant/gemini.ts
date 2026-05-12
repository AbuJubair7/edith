import { GoogleGenerativeAI } from "@google/generative-ai";
import { ChatRequest } from "../interfaces/gemini.interface.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

// 1. Declare the Map at the top of your file (outside the route)
const chatSessions = new Map();

export const getGeminiResponse = async (user: ChatRequest) => {
  // 2. Check if the user exists in the Map. If not, add them with an empty array.
  if (!chatSessions.has(user.name)) {
    chatSessions.set(user.name, []);
  }
  
  const chatHistory = chatSessions.get(user.name);

  // 3. Start the chat using the saved history
  const chat = model.startChat({
    history: chatHistory
  });
  // 4. Send the new message
  const result = await chat.sendMessage(user.message);
  const aiText = result.response.text();

  // 5. IMPORTANT: Update the Map with the new full history
  const updatedHistory = await chat.getHistory();
  chatSessions.set(user.name, updatedHistory);

  return aiText || "No response text from AI";
}