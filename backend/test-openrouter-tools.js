import 'dotenv/config';

async function test() {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPEN_ROUTER_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "nvidia/nemotron-3-ultra-550b-a55b:free",
      messages: [{role: "user", content: "hello"}],
      tools: [{
        type: "function",
        function: {
          name: "add",
          description: "Adds two numbers together",
          parameters: {
            type: "object",
            properties: {
              a: { type: "number" },
              b: { type: "number" }
            },
            required: ["a", "b"]
          }
        }
      }]
    })
  });
  console.log("Status:", res.status);
  const data = await res.text();
  console.log("Data:", data);
}
test();
