import { ChatOpenAI } from "@langchain/openai";
import {
  AgentExecutor,
  createOpenAIFunctionsAgent,
} from "@langchain/classic/agents";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";
import { perplexitySearch } from "./libs/perplexity";
import {
  ChatPromptTemplate,
  MessagesPlaceholder,
} from "@langchain/core/prompts";

/* ---------------- LLM ---------------- */
const llm = new ChatOpenAI({
  model: "gpt-4o-mini",
  temperature: 0.7,
  maxTokens: 2000,
});

/* ---------------- Tool ---------------- */
const perplexityTool = new DynamicStructuredTool({
  name: "perplexity_search",
  description: "Search the web using Perplexity to find current information",
  schema: z.object({
    query: z.string().describe("The search query to look up"),
  }),
  func: async ({ query }) => {
    const result = await perplexitySearch(query);
    // Convert the result to a string format that the agent can understand
    return JSON.stringify(result, null, 2);
  },
});

/* ---------------- Run ---------------- */
(async () => {
  const tools = [perplexityTool];

  const prompt = ChatPromptTemplate.fromMessages([
    [
      "system",
      "You are a helpful research assistant. Use the perplexity_search tool when you need to find current information.",
    ],
    ["human", "{input}"],
    new MessagesPlaceholder("agent_scratchpad"),
  ]);

  const agent = await createOpenAIFunctionsAgent({
    llm,
    tools,
    prompt,
  });

  const executor = new AgentExecutor({
    agent,
    tools,
    verbose: true,
    maxIterations: 5,
  });

  try {
    const response = await executor.invoke({
      input: "can you show me your current credit of openAI",
    });

    console.log("\n=== Final Answer ===");
    console.log(response.output);
  } catch (error) {
    console.error("Error executing agent:", error);
  }
})();
