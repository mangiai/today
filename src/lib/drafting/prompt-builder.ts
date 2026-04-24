import { DailyBriefInput, SourceItem, WeekDay } from "@/lib/content/types";

export function buildDraftPrompt(input: {
  day: WeekDay;
  dayTheme: string;
  brief: DailyBriefInput;
  sources: SourceItem[];
}) {
  const sourceContext = input.sources
    .slice(0, 5)
    .map(
      (source, index) =>
        `${index + 1}. ${source.title}\nURL: ${source.url}\nSnippet: ${source.snippet}`
    )
    .join("\n\n");

  return `
You are a senior AI strategist and engineering leader creating LinkedIn posts.
Write 3 distinct options for a post. Keep each option practical, opinionated, and concise.

Day context: ${input.day}
Theme: ${input.dayTheme}

Daily brief:
- What I am building: ${input.brief.whatBuilding}
- Key lesson: ${input.brief.keyLesson}
- Strong opinion: ${input.brief.strongOpinion}
- Audience: ${input.brief.targetAudience}
- Preferred CTA: ${input.brief.preferredCta}

Grounding sources:
${sourceContext}

Return strict JSON with this shape:
{
  "options": [
    {
      "position": 1,
      "angle": "tactical|contrarian|story",
      "hook": "...",
      "body": "...",
      "cta": "...",
      "hashtags": ["#AI", "#DevOps", "#Automation"],
      "confidenceScore": 0.8
    }
  ]
}
Rules:
- Exactly 3 options.
- Body max 900 characters.
- Hook max 150 characters.
- Hashtags 3 to 6.
- Mention at least one specific source-backed insight in each option.
`.trim();
}
