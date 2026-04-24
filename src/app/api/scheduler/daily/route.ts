import { NextResponse } from "next/server";

import { getDefaultUserId, recordSchedulerRun } from "@/lib/content/store";
import { generateDraftOptions } from "@/lib/drafting/draft-orchestrator";
import { getServerEnv } from "@/lib/env";
import { log } from "@/lib/telemetry/logger";

function buildFallbackBrief(date: string) {
  return {
    briefDate: date,
    whatBuilding: "AI-enabled product workflows and delivery systems",
    keyLesson: "Execution quality improves when scope is constrained and measurable.",
    strongOpinion:
      "Shipping small, validated improvements beats large speculative rewrites.",
    targetAudience: "engineering leaders and AI practitioners",
    preferredCta: "Share a real tactic that worked for your team.",
  };
}

export async function POST(request: Request) {
  const env = getServerEnv();
  const secret = request.headers.get("x-scheduler-secret");

  if (!env.SCHEDULER_SECRET || secret !== env.SCHEDULER_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const runDate = new Date().toISOString().slice(0, 10);
  const userId = getDefaultUserId();

  try {
    const inserted = await recordSchedulerRun({
      userId,
      runDate,
      trigger: "daily-job",
    });

    if (!inserted) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: "Already generated for today.",
      });
    }

    const result = await generateDraftOptions({
      brief: buildFallbackBrief(runDate),
      mode: "scheduled",
    });

    return NextResponse.json({ ok: true, batchId: result.batchId });
  } catch (error) {
    log("error", "Daily scheduler route failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      { error: "Scheduler failed to generate daily drafts." },
      { status: 500 }
    );
  }
}
