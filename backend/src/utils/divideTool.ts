import { tool } from "@langchain/core/tools";
import { z } from "zod";

export const divideTool = tool(async ({ a, b }) => String(a / b), {
  name: "divide",
  description: "Divides the first number by the second and returns the result.",
  schema: z.object({
    a: z.coerce.number().describe("The first number"),
    b: z.coerce.number().describe("The second number"),
  }),
});
