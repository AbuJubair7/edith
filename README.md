# MCP (Model Context Protocol) Notes

## What is MCP?
- An **open standard** invented by Anthropic, then open-sourced
- Just **HTTP + agreed methods** so any AI can talk to any tool server
- Not a product — a protocol, like REST or HTTP
- Any AI **can** implement it, but not all have yet

---

## What Problem It Solves
Without MCP, tool logic is **trapped inside each chatbot**:
```
Chatbot A → get_meetings() copied here
Chatbot B → get_meetings() copied here again
Chatbot C → get_meetings() copied here again
```

With MCP, tool logic lives in **one shared server**:
```
MCP Server → get_meetings() lives here (once)
    ↑              ↑              ↑
Chatbot A     Chatbot B      Chatbot C
```

---

## When to Build an MCP Server?
| Data Source | Build MCP Server? |
|---|---|
| Google Calendar, Gmail, Notion... | ❌ They built it already |
| Your own database | ✅ You build it |

---

## Custom Tool vs MCP Server
| | Custom Tool | MCP Server |
|---|---|---|
| DB fetch code | Same | Same |
| Works with other AIs | ❌ | ✅ |
| Reusable by other devs | ❌ | ✅ |
| Complexity | Simple | A bit more |

> If it's just your chatbot + your DB → custom tool is fine.
> If multiple AIs or devs need it → build MCP server.

---

## MCP is Just JSON-RPC 2.0
Every request to an MCP server follows this structure:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

Agreed MCP methods (like HTTP's GET/POST):
| Method | Purpose |
|---|---|
| `initialize` | Handshake |
| `tools/list` | Ask what tools are available |
| `tools/call` | Call a specific tool |

---

## Raw vs SDK vs Claude Beta

### Raw (you write JSON-RPC manually)
```js
await fetch("http://your-mcp-server.com/mcp/v1", {
  method: "POST",
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} })
});
```

### MCP Client SDK (SDK builds JSON-RPC for you)
```js
const mcpClient = new Client({ name: "chatbot", version: "1.0.0" });
await mcpClient.connect(transport);
const { tools } = await mcpClient.listTools();           // auto JSON-RPC
const result = await mcpClient.callTool({ name: "get_meetings", arguments: { date } });
// you still manually feed result back to Claude
```

### Claude Beta API (Claude does everything)
```js
const response = await client.beta.messages.create({
  model: "claude-sonnet-4-20250514",
  max_tokens: 1000,
  messages,
  mcp_servers: [{ type: "url", url: "https://your-mcp-server.com/mcp/v1" }],
  betas: ["mcp-client-2025-11-20"]
  // Claude auto: tools/list → tools/call → feeds result → final response
});
```

---

## MCP Support Across AIs
| AI | Native MCP Support | How |
|---|---|---|
| Claude | ✅ | `mcp_servers` in beta API |
| GPT-4 | ❌ | Manual fetch + tool loop |
| Gemini | ⚠️ Partial | Manual handling |
| Ollama | ❌ | Manual fetch + tool loop |

---

## Claude Beta API — Key Rules
- Use `client.beta.messages.create()` not `client.messages.create()`
- Pass `betas: ["mcp-client-2025-11-20"]`
- MCP server must be a **public URL** (no localhost)
- Use **ngrok** for local dev: `ngrok http 4000`

---

## One Line Summary
> MCP = HTTP + agreed JSON-RPC methods, so any AI can talk to any tool server without custom integration code.