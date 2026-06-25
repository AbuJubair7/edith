import { ChatOpenAI } from "@langchain/openai";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import 'dotenv/config';

const model = new ChatOpenAI({
  modelName: "nvidia/nemotron-3-ultra-550b-a55b:free",
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

const addTool = tool(
  async ({ a, b }) => {
    return (a + b).toString();
  },
  {
    name: "add",
    description: "Adds two numbers together",
    schema: z.object({
      a: z.number(),
      b: z.number(),
    }),
  }
);

async function test() {
  console.log("Binding tools...");
  const ai = model.bindTools([addTool]);
  console.log("Invoking AI...");
  const res = await ai.invoke("hello");
  console.log("Result:", res);
}

test().catch(console.error);
