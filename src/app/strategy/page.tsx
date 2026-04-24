"use client";

import { useEffect, useState } from "react";

import { DEFAULT_STRATEGY } from "@/lib/content/strategy";
import { StrategyMap, WEEK_DAYS, WeekDay } from "@/lib/content/types";

export default function StrategyPage() {
  const [strategy, setStrategy] = useState<StrategyMap>(DEFAULT_STRATEGY);
  const [status, setStatus] = useState<string>("Loading...");

  useEffect(() => {
    const load = async () => {
      try {
        const response = await fetch("/api/strategy");
        const data = (await response.json()) as { strategy: StrategyMap };
        setStrategy(data.strategy);
        setStatus("Ready");
      } catch {
        setStatus("Using local defaults");
      }
    };
    void load();
  }, []);

  const updateDay = (day: WeekDay, value: string) => {
    setStrategy((current) => ({ ...current, [day]: value }));
  };

  const save = async () => {
    setStatus("Saving...");
    const response = await fetch("/api/strategy", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ strategy }),
    });

    setStatus(response.ok ? "Saved" : "Save failed");
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Weekly Strategy</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Keep your Monday-Sunday framework, then fine-tune each day as your focus
        changes.
      </p>
      <p className="text-xs uppercase tracking-wide text-zinc-500">{status}</p>
      <div className="grid gap-4">
        {WEEK_DAYS.map((day) => (
          <label key={day} className="grid gap-1">
            <span className="text-sm font-medium capitalize">{day}</span>
            <textarea
              value={strategy[day]}
              onChange={(event) => updateDay(day, event.target.value)}
              rows={2}
              className="rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
            />
          </label>
        ))}
      </div>
      <button
        type="button"
        onClick={save}
        className="w-fit rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        Save Strategy
      </button>
    </main>
  );
}
