import { SourceItem } from "@/lib/content/types";
import { getServerEnv } from "@/lib/env";
import { log } from "@/lib/telemetry/logger";

interface SearchInput {
  query: string;
  context: string;
}

export async function searchWeb(input: SearchInput): Promise<SourceItem[]> {
  const env = getServerEnv();
  if (!env.SEARCH_API_KEY) {
    return fallbackSources(input);
  }

  try {
    const sources =
      env.SEARCH_PROVIDER === "serper"
        ? await callSerper(input, env.SEARCH_API_KEY)
        : await callTavily(input, env.SEARCH_API_KEY);

    if (sources.length > 0) {
      return dedupeAndRank(sources).slice(0, 6);
    }
  } catch (error) {
    log("warn", "Search provider call failed. Falling back to synthetic sources.", {
      error: error instanceof Error ? error.message : "Unknown error",
      provider: env.SEARCH_PROVIDER,
    });
  }

  return fallbackSources(input);
}

async function callTavily(input: SearchInput, apiKey: string): Promise<SourceItem[]> {
  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      api_key: apiKey,
      query: `${input.query} ${input.context}`.trim(),
      search_depth: "basic",
      include_answer: false,
      max_results: 8,
    }),
  });

  if (!response.ok) {
    throw new Error(`Tavily error ${response.status}`);
  }

  const data = (await response.json()) as {
    results?: Array<{ title: string; url: string; content?: string; score?: number }>;
  };

  return (data.results ?? []).map((item) => ({
    title: item.title,
    url: item.url,
    snippet: item.content ?? "No summary available.",
    score: Number(item.score ?? 0.5),
  }));
}

async function callSerper(input: SearchInput, apiKey: string): Promise<SourceItem[]> {
  const response = await fetch("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify({
      q: `${input.query} ${input.context}`.trim(),
      num: 8,
    }),
  });

  if (!response.ok) {
    throw new Error(`Serper error ${response.status}`);
  }

  const data = (await response.json()) as {
    organic?: Array<{ title: string; link: string; snippet?: string; position?: number }>;
  };

  return (data.organic ?? []).map((item) => ({
    title: item.title,
    url: item.link,
    snippet: item.snippet ?? "No summary available.",
    score: 1 / Math.max(1, item.position ?? 1),
  }));
}

function dedupeAndRank(sources: SourceItem[]): SourceItem[] {
  const byUrl = new Map<string, SourceItem>();
  for (const source of sources) {
    const existing = byUrl.get(source.url);
    if (!existing || source.score > existing.score) {
      byUrl.set(source.url, source);
    }
  }

  return Array.from(byUrl.values()).sort((a, b) => b.score - a.score);
}

function fallbackSources(input: SearchInput): SourceItem[] {
  return [
    {
      title: "State of AI Engineering Workflows",
      url: "https://example.com/ai-engineering-workflows",
      snippet:
        "Recent trend report about combining LLM tools with software delivery workflows.",
      score: 0.88,
    },
    {
      title: "DevOps Automation Patterns in 2026",
      url: "https://example.com/devops-automation-2026",
      snippet:
        "Overview of pragmatic CI/CD and cloud operations patterns teams are implementing now.",
      score: 0.84,
    },
    {
      title: `Context note: ${input.query}`,
      url: "https://example.com/context-query",
      snippet: `Fallback source generated because search API is unavailable. Context: ${input.context}`,
      score: 0.7,
    },
  ];
}
