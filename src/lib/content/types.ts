export const WEEK_DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

export type WeekDay = (typeof WEEK_DAYS)[number];

export type StrategyMap = Record<WeekDay, string>;

export interface DailyBriefInput {
  briefDate: string;
  whatBuilding: string;
  keyLesson: string;
  strongOpinion: string;
  targetAudience: string;
  preferredCta: string;
}

export interface SourceItem {
  title: string;
  url: string;
  snippet: string;
  score: number;
}

export interface DraftOption {
  id?: string;
  position: number;
  angle: string;
  hook: string;
  body: string;
  cta: string;
  hashtags: string[];
  confidenceScore: number;
  sourceRefs: SourceItem[];
}

export interface GeneratedDraftSet {
  batchId: string;
  researchRunId: string;
  query: string;
  strategyDay: WeekDay;
  sources: SourceItem[];
  options: DraftOption[];
}
