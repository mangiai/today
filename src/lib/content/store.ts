import { randomUUID } from "node:crypto";

import { DEFAULT_STRATEGY, getWeekday, validateStrategyMap } from "@/lib/content/strategy";
import {
  DailyBriefInput,
  DraftOption,
  GeneratedDraftSet,
  SourceItem,
  StrategyMap,
  WeekDay,
} from "@/lib/content/types";
import { getServerEnv } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

type DraftGenerationMode = "manual" | "scheduled";
type SchedulerTrigger = "daily-job" | "manual-regenerate";

const inMemoryDb = {
  strategyByUser: new Map<string, StrategyMap>(),
  draftsByBatch: new Map<string, GeneratedDraftSet>(),
};

export async function getStrategyForUser(userId: string): Promise<StrategyMap> {
  const admin = await createSupabaseAdminClient();
  if (!admin) {
    return inMemoryDb.strategyByUser.get(userId) ?? DEFAULT_STRATEGY;
  }

  const { data } = await admin
    .from("weekly_strategy_templates")
    .select("strategy")
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();

  if (validateStrategyMap(data?.strategy)) {
    return data.strategy;
  }

  return DEFAULT_STRATEGY;
}

export async function saveStrategyForUser(
  userId: string,
  strategy: StrategyMap
): Promise<void> {
  const admin = await createSupabaseAdminClient();
  if (!admin) {
    inMemoryDb.strategyByUser.set(userId, strategy);
    return;
  }

  await admin
    .from("weekly_strategy_templates")
    .update({ is_active: false })
    .eq("user_id", userId);

  await admin.from("weekly_strategy_templates").insert({
    user_id: userId,
    strategy,
    is_active: true,
  });
}

export async function persistDraftSet(input: {
  userId: string;
  brief: DailyBriefInput;
  query: string;
  sources: SourceItem[];
  options: DraftOption[];
  generationMode: DraftGenerationMode;
}): Promise<GeneratedDraftSet> {
  const admin = await createSupabaseAdminClient();
  const strategyDay = getWeekday(input.brief.briefDate);
  const batchId = randomUUID();
  const researchRunId = randomUUID();
  const optionsWithIds = input.options.map((option) => ({
    ...option,
    id: option.id ?? randomUUID(),
  }));

  if (!admin) {
    const draftSet: GeneratedDraftSet = {
      batchId,
      researchRunId,
      query: input.query,
      strategyDay,
      sources: input.sources,
      options: optionsWithIds,
    };
    inMemoryDb.draftsByBatch.set(batchId, draftSet);
    return draftSet;
  }

  const { data: briefData, error: briefError } = await admin
    .from("daily_briefs")
    .upsert(
      {
        user_id: input.userId,
        brief_date: input.brief.briefDate,
        what_building: input.brief.whatBuilding,
        key_lesson: input.brief.keyLesson,
        strong_opinion: input.brief.strongOpinion,
        target_audience: input.brief.targetAudience,
        preferred_cta: input.brief.preferredCta,
      },
      { onConflict: "user_id,brief_date" }
    )
    .select("id")
    .single();

  if (briefError || !briefData) {
    throw new Error(`Unable to persist daily brief: ${briefError?.message}`);
  }

  const { data: researchData, error: researchError } = await admin
    .from("research_runs")
    .insert({
      id: researchRunId,
      user_id: input.userId,
      daily_brief_id: briefData.id,
      strategy_day: strategyDay,
      query: input.query,
      ranked_sources: input.sources,
    })
    .select("id")
    .single();

  if (researchError || !researchData) {
    throw new Error(`Unable to persist research run: ${researchError?.message}`);
  }

  const { data: batchData, error: batchError } = await admin
    .from("draft_batches")
    .insert({
      id: batchId,
      user_id: input.userId,
      daily_brief_id: briefData.id,
      research_run_id: researchData.id,
      generation_mode: input.generationMode,
      generated_for_date: input.brief.briefDate,
    })
    .select("id")
    .single();

  if (batchError || !batchData) {
    throw new Error(`Unable to persist draft batch: ${batchError?.message}`);
  }

  const payload = optionsWithIds.map((option) => ({
    id: option.id,
    draft_batch_id: batchData.id,
    user_id: input.userId,
    position: option.position,
    angle: option.angle,
    hook: option.hook,
    body: option.body,
    cta: option.cta,
    hashtags: option.hashtags,
    source_refs: option.sourceRefs,
    confidence_score: option.confidenceScore,
  }));

  const { error: optionError } = await admin.from("draft_options").insert(payload);
  if (optionError) {
    throw new Error(`Unable to persist draft options: ${optionError.message}`);
  }

  return {
    batchId: batchData.id,
    researchRunId: researchData.id,
    query: input.query,
    strategyDay,
    sources: input.sources,
    options: optionsWithIds,
  };
}

export async function recordSchedulerRun(input: {
  userId: string;
  runDate: string;
  trigger: SchedulerTrigger;
  draftBatchId?: string;
}): Promise<boolean> {
  const admin = await createSupabaseAdminClient();
  if (!admin) {
    return true;
  }

  const { error } = await admin.from("scheduler_runs").insert({
    user_id: input.userId,
    run_date: input.runDate,
    trigger: input.trigger,
    draft_batch_id: input.draftBatchId ?? null,
  });

  if (!error) {
    return true;
  }

  if (error.code === "23505") {
    return false;
  }

  throw new Error(`Unable to record scheduler run: ${error.message}`);
}

export async function saveOutcome(input: {
  userId: string;
  draftOptionId: string;
  impressions: number;
  comments: number;
  saves: number;
  notes?: string;
}) {
  const admin = await createSupabaseAdminClient();
  if (!admin) {
    return;
  }

  const { error } = await admin.from("post_outcomes").insert({
    user_id: input.userId,
    draft_option_id: input.draftOptionId,
    impressions: input.impressions,
    comments: input.comments,
    saves: input.saves,
    notes: input.notes,
  });

  if (error) {
    throw new Error(`Unable to save outcome: ${error.message}`);
  }
}

export function getDefaultUserId() {
  return getServerEnv().DEMO_USER_ID;
}

export function getStrategySlotForDate(
  strategy: StrategyMap,
  date: string
): { day: WeekDay; theme: string } {
  const day = getWeekday(date);
  return { day, theme: strategy[day] };
}
