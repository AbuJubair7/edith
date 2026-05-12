import ollama from "ollama";
import { ChatRequest } from "../interfaces/gemini.interface.js";
import { findRelevantContext } from "./rag.js";
import { mathTools, plus, minus } from "../utils/tools.js";

const chatSessions = new Map();

export const getLocalChatResponse = async (user: ChatRequest, onWord: (word: string) => void, checkCancelled: () => boolean) => {
  if (!chatSessions.has(user.name)) {
    chatSessions.set(user.name, []);
  }
  
  let chatHistory = chatSessions.get(user.name);

  if (chatHistory.length > 10) {
    chatHistory = chatHistory.slice(-10);
    chatSessions.set(user.name, chatHistory);
  }

  const pdfContext = await findRelevantContext(user.message);
  let finalMessage = user.message;
  
  if (pdfContext) {
    finalMessage = `Here is some context from my document: ${pdfContext}\n\nUse this information to answer my question. If the information is not relevant, ignore it.\n\n${user.message}`
  }
  chatHistory.push({ role: "user", content: finalMessage });

  try {
    let fullResponse = '';

    let isProccesing: boolean = true;
    // toolCalling loop
    while(isProccesing) {
      const responseStream = await ollama.chat({
        model: "llama3.2",
        messages: chatHistory,
        tools: mathTools,
        stream: true
      });
      let toolCalls: any[] = [];

      for await (const chunk of responseStream) {
        if (checkCancelled()) {
          isProccesing = false;
          break;
        }

        if (chunk.message.tool_calls) {
          toolCalls = chunk.message.tool_calls; 
          break;
        }
        const word = chunk.message.content;
        fullResponse += word;
        onWord(word);
      }
      if (toolCalls && toolCalls.length > 0) {
        chatHistory.push({ role: "assistant", tool_calls: toolCalls });
        console.log("Tool calls:", toolCalls);

        for (const tool of toolCalls) {
          const {name, arguments: args} = tool.function;
          console.log(name, args.a, args.b);
          const result = name === "plus" ? plus(args.a, args.b) : minus(args.a, args.b);
          chatHistory.push({role: "tool", content: String(result)});
        }
      } else {
        isProccesing = false;
      }
    }

    chatHistory.push({role: "assistant", content: fullResponse});
    return fullResponse;

  } catch (error) {
    console.error("Local AI Chat Error:", error);
    return "Failed to communicate with local AI.";
  }
};