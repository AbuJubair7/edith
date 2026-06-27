import { ChatGroq } from "@langchain/groq";
import { createToolCallingAgent, AgentExecutor } from "@langchain/classic/agents";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";
import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { addTool } from "../utils/addTool.js";
import { minusTool } from "../utils/minusTool.js";
import { multiplyTool } from "../utils/multiplyTool.js";
import { divideTool } from "../utils/divideTool.js";
import { ChatRequest } from "../interfaces/gemini.interface.js";
import "dotenv/config";

const tools = [addTool, minusTool, multiplyTool, divideTool];

const prompt = ChatPromptTemplate.fromMessages([
  ["system", "You are a helpful assistant. Use tools when needed."],
  new MessagesPlaceholder("chat_history"),
  ["human", "{input}"],
  new MessagesPlaceholder("agent_scratchpad"),
]);

const model = new ChatGroq({
  model: process.env.MODEL_NAME || "",
  apiKey: process.env.API_KEY || "",
});

const agent = await createToolCallingAgent({ llm: model, tools, prompt });
const executor = new AgentExecutor({ agent, tools });

const chatSessions = new Map<string, (HumanMessage | AIMessage)[]>();

export const getLocalChatResponse = async (
  user: ChatRequest,
  onWord: (word: string) => void,
  checkCancelled: () => boolean,
) => {
  if (!chatSessions.has(user.name)) {
    chatSessions.set(user.name, []);
  }

  let chatHistory = chatSessions.get(user.name)!;

  if (chatHistory.length > 10) {
    chatHistory = chatHistory.slice(-10);
    chatSessions.set(user.name, chatHistory);
  }

  chatHistory.push(new HumanMessage(user.message));

  const eventStream = await executor.streamEvents(
    {
      input: user.message,
      chat_history: chatHistory,
    },
    { version: "v2" }
  );

  let streamed = "";
  
  for await (const event of eventStream) {
    if (checkCancelled()) break;
    
    // Log when a tool starts being used
    if (event.event === "on_tool_start") {
      console.log(`[Tool Used]: ${event.name}`);
      console.log(`[Tool Input]:`, event.data.input);
    }
    
    if (event.event === "on_chat_model_stream" && event.data.chunk?.content) {
      const token = event.data.chunk.content;
      streamed += token;
      onWord(token);
    }
  }

  chatHistory.push(new AIMessage(streamed));
  chatSessions.set(user.name, chatHistory);
};