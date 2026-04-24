import { NextResponse } from "next/server";

import { getDefaultUserId, saveOutcome } from "@/lib/content/store";
import { outcomeSchema } from "@/lib/content/validators";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = outcomeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid outcome payload.", details: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    await saveOutcome({
      userId: getDefaultUserId(),
      ...parsed.data,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to store outcome.",
      },
      { status: 500 }
    );
  }
}
