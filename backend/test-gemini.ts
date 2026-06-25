import { ChatOpenAI } from "@langchain/openai";
import 'dotenv/config';

const model = new ChatOpenAI({
  modelName: "google/gemini-2.5-flash:free", // or any other free model
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

async function test() {
  console.log("Invoking gemini...");
  try {
    const res = await model.invoke("what is 5 plus 5");
    console.log("Result:", res.content);
  } catch (err) {
    console.error(err);
  }
}

test();
