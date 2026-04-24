import { NextResponse } from "next/server";

import { dailyBriefSchema } from "@/lib/content/validators";
import { generateDraftOptions } from "@/lib/drafting/draft-orchestrator";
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

    return NextResponse.json(result);
  } catch (error) {
    log("error", "Generate route failed", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to generate drafts.",
      },
      { status: 500 }
    );
  }
}
