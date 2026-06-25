import { ChatOpenAI } from "@langchain/openai";
import { minusTool } from "../utils/minusTool.js";
import { addTool } from "../utils/addTool.js";
import { ChatRequest } from "../interfaces/gemini.interface.js";
import { AIMessage, HumanMessage, ToolMessage } from "@langchain/core/messages";
import 'dotenv/config';

console.log("OPEN_ROUTER_API_KEY:", process.env.OPEN_ROUTER_API_KEY);

const toolMap: Record<string, any> = {
  add: addTool,
  minus: minusTool,
};

const chatSessions = new Map();

const model = new ChatOpenAI({
  modelName: "google/gemma-4-31b-it:free", // This is a free model you can test with
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

const ai = model.bindTools([addTool, minusTool]);

export const getLocalChatResponse = async (
  user: ChatRequest,
  onWord: (word: string) => void,
  checkCancelled: () => boolean,
) => {
  if (!chatSessions.has(user.name)) {
    chatSessions.set(user.name, []);
  }

  let chatHistory = chatSessions.get(user.name);

  if (chatHistory.length > 10) {
    chatHistory = chatHistory.slice(-10);
    chatSessions.set(user.name, chatHistory);
  }

  let finalMessage = user.message;
  chatHistory.push(new HumanMessage(finalMessage));
  let endProcessing = false;

  while (!endProcessing) {
    const response = await ai.invoke(chatHistory);

    if (response.tool_calls && response.tool_calls.length > 0) {
      chatHistory.push(response);
      for (const toolCall of response.tool_calls) {
        let tool = toolMap[toolCall.name];
        if (tool) {
          console.log(
            `Invoking tool: ${toolCall.name} with args:`,
            toolCall.args,
          );
          const toolResult = await tool.invoke(toolCall.args);
          chatHistory.push(
            new ToolMessage({
              content: toolResult.toString(),
              tool_call_id: toolCall.id!,
            }),
          );
        }
      }
    } else {
      endProcessing = true;
      let finalResponse = "";
      const stream = await ai.stream(chatHistory);
      for await (const chunk of stream) {
        if (checkCancelled()) {
          break;
        }
        const content = chunk.content.toString();
        finalResponse += content;
        onWord(content);
      }
      const finalAiMessage = new AIMessage(finalResponse);
      chatHistory.push(finalAiMessage);
      chatSessions.set(user.name, chatHistory);
    }
  }
};
