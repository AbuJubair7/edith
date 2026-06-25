import { ChatOpenAI } from "@langchain/openai";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import 'dotenv/config';

const model = new ChatOpenAI({
  modelName: "google/gemma-4-31b-it:free",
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
  console.log("Invoking gemma with tools...");
  const ai = model.bindTools([addTool]);
  try {
    const res = await ai.invoke("what is 5 plus 5? Please use the tool to calculate it.");
    console.log("Result:", res);
  } catch (err) {
    console.error(err);
  }
}

test();
