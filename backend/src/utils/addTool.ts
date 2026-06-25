import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const addTool = tool(async ({ a, b }) => String(a + b), {
  name: "add",
  description: "Adds two numbers and returns the result.",
  schema: z.object({
    a: z.coerce.number().describe("The first number"),
    b: z.coerce.number().describe("The second number"),
  }),
});
