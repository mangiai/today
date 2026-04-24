import { NextResponse } from "next/server";

import { dailyBriefSchema } from "@/lib/content/validators";
import { generateDraftOptions } from "@/lib/drafting/draft-orchestrator";
import { getDefaultUserId, recordSchedulerRun } from "@/lib/content/store";
import { log } from "@/lib/telemetry/logger";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = dailyBriefSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid brief payload.", details: parsed.error.issues },
        { status: 400 }
      );
    }

    const result = await generateDraftOptions({
      brief: parsed.data,
      mode: "manual",
    });

    await recordSchedulerRun({
      userId: getDefaultUserId(),
      runDate: parsed.data.briefDate,
      trigger: "manual-regenerate",
      draftBatchId: result.batchId,
    });

    return NextResponse.json(result);
  } catch (error) {
    log("error", "Regenerate route failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to regenerate drafts.",
      },
      { status: 500 }
    );
  }
}
