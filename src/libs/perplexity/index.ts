import Perplexity from "@perplexity-ai/perplexity_ai";

const client = new Perplexity({
  apiKey: process.env.PERPLEXITY_API_KEY, // Ensure API key is set
});

/**
 * Search using Perplexity API
 * @param query - The search query string
 * @returns Search results from Perplexity
 */
export const perplexitySearch = async (query: string) => {
  try {
    console.log(`Searching Perplexity for: "${query}"`);

    const search = await client.search.create({
      query: query,
      // Optional: Uncomment to limit results
      // max_results: 5,
    });

    console.log("Search completed successfully");

    // Return the search results
    // The structure depends on Perplexity API response format
    // Common fields: answer, sources, citations
    return search;
  } catch (err: any) {
    console.error("Perplexity search error:", err.message || err);

    // Return a more informative error message
    throw new Error(
      `Perplexity search failed: ${err.message || "Unknown error"}`
    );
  }
};
