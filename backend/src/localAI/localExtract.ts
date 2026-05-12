import ollama from "ollama";

export const getOllamaResponse = async (rawData: string) => {
  const fullPrompt = `
    You are a strict data extraction tool. 
    Analyze the provided text and extract the user's name, email, and phone number.
    You must respond ONLY with valid JSON. 
    Do not include any conversational text or formatting.
    
    Data to process:
    ${rawData}
  `;

  try {
    const result = await ollama.generate({
      model: "llama3.2",
      prompt: fullPrompt,
      format: "json", // This forces the clean JSON output
      stream: false
    });

    return result.response; 
  } catch (error) {
    console.error("Ollama SDK Error:", error);
    return null;
  }
};