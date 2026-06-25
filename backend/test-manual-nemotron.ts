import { ChatOpenAI } from "@langchain/openai";
import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import 'dotenv/config';

const model = new ChatOpenAI({
  modelName: "nvidia/nemotron-3-ultra-550b-a55b:free",
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

const sysPrompt = `You have access to the following tools:
1. add: Adds two numbers. Schema: { "a": number, "b": number }
2. minus: Subtracts two numbers. Schema: { "a": number, "b": number }

If you need to use a tool, respond EXACTLY with a JSON object like this:
{"tool_call": {"name": "add", "args": {"a": 5, "b": 5}}}
Do not include any other text.
If you do not need to use a tool, just answer normally.`;

async function test() {
  console.log("Invoking nemotron manually...");
  try {
    const res = await model.invoke([
      new SystemMessage(sysPrompt),
      new HumanMessage("what is 5 plus 5? use the tool please.")
    ]);
    console.log("Result:", res.content);
  } catch (err) {
    console.error(err);
  }
}

test();
