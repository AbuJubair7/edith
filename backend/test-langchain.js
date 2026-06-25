import { ChatOpenAI } from "@langchain/openai";
import 'dotenv/config';

const model = new ChatOpenAI({
  modelName: "nvidia/nemotron-3-ultra-550b-a55b:free",
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

async function main() {
  const response = await model.invoke("hello");
  console.log(response);
}
main();
