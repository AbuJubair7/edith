import "dotenv/config"; // ← runs first, before any other import below
import multer from "multer";
import express, { raw, Request, response, Response } from "express";
import cors from "cors";
import { getGeminiResponse } from "./assistant/gemini.js";
import { ChatRequest } from "./interfaces/gemini.interface.js";
import { getExtractedData } from "./assistant/extractor.js";
import { getOllamaResponse } from "./localAI/localExtract.js";
// import { getLocalChatResponse } from "./localAI/ollama.js";
import { getLocalChatResponse } from "./localAI/langchain.js";
import { processPdf } from "./utils/processPdf.js";

const upload = multer();
const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Welcome to Gemini Chatbot API");
});

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "File is required" });
    const chunkCount = await processPdf(req.file.buffer);
    return res.status(200).json({ chunkCount });
  } catch (err) {
    console.error("Error:", err);
    return res.status(500).json({ error: "Failed to process PDF" });
  }
});

app.post("/chat", async (req: Request<{}, {}, ChatRequest>, res: Response) => {
  try {
    const user: ChatRequest = req.body;
    if (!user.message || !user.name) {
      return res.status(400).json({ error: "Message and name are required" });
    }

    // Tell the browser: "I'm streaming plain text, send each chunk immediately"
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no"); // disables nginx buffering if any

    // Flush headers NOW — the browser receives the 200 response immediately.
    res.flushHeaders();

    await getLocalChatResponse(
      user,
      (word) => {
        res.write(word);
      },
      () => {
        // The most reliable way to check if the client disconnected during streaming
        return req.socket.destroyed;
      },
    );

    res.end();
  } catch (error) {
    console.error("Error:", error);
    
    // Safely handle errors without crashing the server if headers are already sent
    if (!res.headersSent) {
      res.status(500).json({ error: "Failed to communicate with AI" });
    } else {
      res.end(); 
    }
  }
});

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

server.on("error", (err) => {
  console.error("Server error:", err);
});
server.on("close", () => {
  console.log("Server closed");
});
server.on("listening", () => {
  console.log("Server is listening");
});
server.on("connection", (socket) => {
  console.log("New connection established");
  socket.on("close", () => {
    console.log("Connection closed");
  });
});