# AI Chatbot Backend Architecture

## 1. Core System & Memory
- **Persistent Chat History**: The server maintains continuous memory. Chat sessions are stored in a persistent memory map linked to the user's name, allowing the AI to retain full conversational context across multiple interactions without losing history between requests.

## 2. RAG (Retrieval-Augmented Generation) Pipeline
- **Document Ingestion**: Uploaded PDFs are parsed and split intelligently by words (with a 200-character overlap) rather than hard character limits. This ensures context is never lost at the boundaries of text chunks.
- **Vector Database**: Text chunks are converted into mathematical embeddings using the `nomic-embed-text` model and stored in the vector database.
- **Context Retrieval**: When a user asks a question, their query is converted into an embedding. The system uses Cosine Similarity to find the top two most relevant document chunks.
- **Prompt Injection**: The relevant chunks are extracted, joined together, and secretly injected into the AI's prompt as context before generating the final response.

## 3. Autonomous Tool Calling
- **Tool Execution**: The AI is equipped with external tools (e.g., math functions). When it needs to perform an operation, it pauses text generation and returns a `tool_calls` request with the required arguments.
- **Multi-Step Reasoning**: Complex queries requiring multiple operations are handled via a backend `while` loop. The server intercepts the tool request, executes the calculation, feeds the result back to the AI, and loops until the AI has all the data it needs to generate a final, natural language answer.

## 4. Real-Time Streaming
- **Live Connection**: The server communicates with the Ollama engine via an open asynchronous stream (`stream: true`). 
- **Chunk-by-Chunk Delivery**: Instead of waiting for the AI to finish its complete thought, the backend catches individual words the exact millisecond they are generated and instantly forwards them to the frontend, creating a seamless real-time typing effect for the user.

