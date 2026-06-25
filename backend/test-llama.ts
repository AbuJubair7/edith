import { ChatOpenAI } from "@langchain/openai";
import { tool } from "@langchain/core/tools";
import { z } from "zod";
import 'dotenv/config';

const model = new ChatOpenAI({
  modelName: "meta-llama/llama-3.3-70b-instruct:free",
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
  console.log("Invoking llama with tools...");
  const ai = model.bindTools([addTool]);
  try {
    const res = await ai.invoke("what is 5 plus 5");
    console.log("Result:", res);
  } catch (err) {
    console.error(err);
  }
}

test();
