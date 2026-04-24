import { describe, expect, it } from "vitest";

import { buildDraftPrompt } from "./prompt-builder";

describe("buildDraftPrompt", () => {
  it("embeds day, theme, and source context", () => {
    const prompt = buildDraftPrompt({
      day: "wednesday",
      dayTheme: "Tech news and analysis",
      brief: {
        briefDate: "2026-04-24",
        whatBuilding: "AI workflow tooling",
        keyLesson: "Small loops beat large plans.",
        strongOpinion: "Most teams overbuild too early.",
        targetAudience: "engineering managers",
        preferredCta: "Share your best tactic.",
      },
      sources: [
        {
          title: "Example Source",
          url: "https://example.com/source",
          snippet: "A trend summary.",
          score: 0.9,
        },
      ],
    });

    expect(prompt).toContain("wednesday");
    expect(prompt).toContain("Tech news and analysis");
    expect(prompt).toContain("Example Source");
  });
});
