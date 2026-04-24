import { DailyBriefInput, DraftOption, GeneratedDraftSet } from "@/lib/content/types";
import { getServerEnv } from "@/lib/env";
import { searchWeb } from "@/lib/research/search-client";
import {
  getDefaultUserId,
  getStrategyForUser,
  getStrategySlotForDate,
  persistDraftSet,
} from "@/lib/content/store";
import { buildDraftPrompt } from "@/lib/drafting/prompt-builder";
import { log } from "@/lib/telemetry/logger";

interface OrchestratorInput {
  brief: DailyBriefInput;
  mode: "manual" | "scheduled";
}

export async function generateDraftOptions(
  input: OrchestratorInput
): Promise<GeneratedDraftSet> {
  const userId = getDefaultUserId();
  const strategy = await getStrategyForUser(userId);
  const slot = getStrategySlotForDate(strategy, input.brief.briefDate);
  const query = `${slot.theme} ${input.brief.whatBuilding} ${input.brief.targetAudience}`;

  const sources = await searchWeb({
    query,
    context: `${input.brief.keyLesson}. ${input.brief.strongOpinion}`,
  });

  const prompt = buildDraftPrompt({
    day: slot.day,
    dayTheme: slot.theme,
    brief: input.brief,
    sources,
  });

  const options = await createDrafts(prompt, input.brief, sources);
  return persistDraftSet({
    userId,
    brief: input.brief,
    query,
    sources,
    options,
    generationMode: input.mode,
  });
}

async function createDrafts(
  prompt: string,
  brief: DailyBriefInput,
  sources: GeneratedDraftSet["sources"]
): Promise<DraftOption[]> {
  const env = getServerEnv();

  if (!env.OPENAI_API_KEY) {
    return heuristicDrafts(brief, sources);
  }

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "You produce high-signal LinkedIn drafts for technical thought leadership.",
          },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`LLM request failed with status ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("LLM returned no content.");
    }

    const parsed = JSON.parse(content) as { options?: DraftOption[] };
    if (!parsed.options || parsed.options.length !== 3) {
      throw new Error("LLM response did not include exactly 3 options.");
    }

    return parsed.options.map((option, index) => ({
      ...option,
      position: index + 1,
      sourceRefs: sources,
      confidenceScore: clamp(option.confidenceScore ?? 0.65),
    }));
  } catch (error) {
    log("warn", "LLM generation failed; using heuristic drafts.", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return heuristicDrafts(brief, sources);
  }
}

function heuristicDrafts(
  brief: DailyBriefInput,
  sources: GeneratedDraftSet["sources"]
): DraftOption[] {
  return [
    {
      position: 1,
      angle: "Tactical",
      hook: `A practical way I am improving ${brief.whatBuilding}.`,
      body: `This week I focused on ${brief.whatBuilding}. The key lesson: ${brief.keyLesson}. One strong takeaway from current industry signals is that teams moving faster are simplifying execution loops and measuring fewer but better metrics. Source-backed context reinforced this approach.`,
      cta: `If you are working on similar systems, what would you optimize first? ${brief.preferredCta}`,
      hashtags: ["#AI", "#SoftwareEngineering", "#DevOps"],
      confidenceScore: 0.72,
      sourceRefs: sources,
    },
    {
      position: 2,
      angle: "Contrarian",
      hook: `Hot take: ${brief.strongOpinion}`,
      body: `Most teams overcomplicate their stack before validating outcomes. While building ${brief.whatBuilding}, I learned that ${brief.keyLesson}. Recent trend coverage points in the same direction: compounding wins come from sharp priorities and execution discipline.`,
      cta: `Agree or disagree? I would like your perspective, especially from ${brief.targetAudience}.`,
      hashtags: ["#Leadership", "#Automation", "#TechStrategy"],
      confidenceScore: 0.69,
      sourceRefs: sources,
    },
    {
      position: 3,
      angle: "Story",
      hook: `A short story from this week building ${brief.whatBuilding}.`,
      body: `I started with one assumption and quickly found friction. The turning point was embracing this lesson: ${brief.keyLesson}. That shift changed how we prioritized and helped us align execution around tangible outcomes. External trends also show that this pragmatic approach is winning right now.`,
      cta: `${brief.preferredCta} What is one decision that changed your current project trajectory?`,
      hashtags: ["#Innovation", "#AIFounders", "#MachineLearning"],
      confidenceScore: 0.7,
      sourceRefs: sources,
    },
  ];
}

function clamp(value: number): number {
  if (Number.isNaN(value)) {
    return 0.5;
  }

  return Math.min(1, Math.max(0, value));
}
