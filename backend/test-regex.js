const content = 'Sure! Here is the JSON: {"tool_call": {"name": "add", "args": {"a": 5, "b": 5}}}';
const match = content.match(/\{\s*"tool_call"\s*:\s*\{[\s\S]*\}\s*\}/);
console.log(match ? JSON.parse(match[0]) : "no match");
