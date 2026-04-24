import { StrategyMap, WEEK_DAYS, WeekDay } from "@/lib/content/types";

export const DEFAULT_STRATEGY: StrategyMap = {
  monday: "Personal insights and reflections from recent work.",
  tuesday: "Practical technical tip or short tutorial.",
  wednesday: "Tech news plus your analysis and opinion.",
  thursday: "Project highlight or case study breakdown.",
  friday: "Engagement-first question or poll to spark discussion.",
  saturday: "Experiment log: tools, systems, or workflows tested.",
  sunday: "Week recap with lessons and next-week focus.",
};

export function getWeekday(dateInput: string): WeekDay {
  const date = new Date(dateInput);
  const day = date.getUTCDay();
  return WEEK_DAYS[(day + 6) % 7];
}

export function validateStrategyMap(
  candidate: unknown
): candidate is StrategyMap {
  if (!candidate || typeof candidate !== "object") {
    return false;
  }

  return WEEK_DAYS.every((day) => {
    const value = (candidate as Record<string, unknown>)[day];
    return typeof value === "string" && value.trim().length > 0;
  });
}
