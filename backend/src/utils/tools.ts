// 1. The actual Node functions
export const plus = (a: number, b: number) => a + b;
export const minus = (a: number, b: number) => a - b;

// 2. The manuals (Schemas) for the AI
export const mathTools = [
  {
    type: "function",
    function: {
      name: "plus",
      description: "Add two numbers together.",
      parameters: {
        type: "object",
        properties: {
          a: { type: "number", description: "The first number" },
          b: { type: "number", description: "The second number" }
        },
        required: ["a", "b"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "minus",
      description: "Subtract the second number from the first number.",
      parameters: {
        type: "object",
        properties: {
          a: { type: "number", description: "The number to subtract from" },
          b: { type: "number", description: "The number to subtract" }
        },
        required: ["a", "b"]
      }
    }
  }
];