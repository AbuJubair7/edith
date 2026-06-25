import { ChatOpenAI } from "@langchain/openai";
import 'dotenv/config';

const model = new ChatOpenAI({
  modelName: "nvidia/nemotron-3-ultra-550b-a55b:free",
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

async function test() {
  console.log("Invoking AI without tools...");
  const res = await model.invoke("what is 5 plus 5");
  console.log("Result:", res.content);
}

test().catch(console.error);
