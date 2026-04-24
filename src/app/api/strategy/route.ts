import { NextResponse } from "next/server";

import { DEFAULT_STRATEGY } from "@/lib/content/strategy";
import { StrategyMap } from "@/lib/content/types";
import {
  getDefaultUserId,
  getStrategyForUser,
  saveStrategyForUser,
} from "@/lib/content/store";

export async function GET() {
  try {
    const userId = getDefaultUserId();
    const strategy = await getStrategyForUser(userId);
    return NextResponse.json({ strategy });
  } catch (error) {
    return NextResponse.json(
      {
        strategy: DEFAULT_STRATEGY,
        warning: error instanceof Error ? error.message : "Falling back to defaults.",
      },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { strategy: StrategyMap };
    await saveStrategyForUser(getDefaultUserId(), body.strategy);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save strategy." },
      { status: 500 }
    );
  }
}
