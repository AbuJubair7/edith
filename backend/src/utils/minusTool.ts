import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const minusTool = tool(async ({ a, b }) => String(a - b), {
  name: "minus",
  description:
    "Subtracts the first number from the second and returns the result.",
  schema: z.object({
    a: z.coerce.number().describe("The first number"),
    b: z.coerce.number().describe("The second number"),
  }),
});
