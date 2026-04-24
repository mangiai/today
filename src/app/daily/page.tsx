"use client";

import { useMemo, useState } from "react";

import { DraftOption, SourceItem } from "@/lib/content/types";

interface GenerateResponse {
  batchId: string;
  strategyDay: string;
  query: string;
  sources: SourceItem[];
  options: DraftOption[];
}

export default function DailyPage() {
  const defaultDate = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<GenerateResponse | null>(null);
  const [form, setForm] = useState({
    briefDate: defaultDate,
    whatBuilding: "",
    keyLesson: "",
    strongOpinion: "",
    targetAudience: "",
    preferredCta: "",
  });

  const [error, setError] = useState<string | null>(null);
  const [outcomeStatus, setOutcomeStatus] = useState<string>("");
  const [outcomeForm, setOutcomeForm] = useState({
    draftOptionId: "",
    impressions: 0,
    comments: 0,
    saves: 0,
    notes: "",
  });

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const run = async (endpoint: "/api/drafts/generate" | "/api/drafts/regenerate") => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const payload = (await response.json()) as GenerateResponse & { error?: string };
      if (!response.ok) {
        setError(payload.error ?? "Could not generate drafts.");
      } else {
        setData(payload);
        setOutcomeForm((current) => ({
          ...current,
          draftOptionId: payload.options[0]?.id ?? "",
        }));
      }
    } catch {
      setError("Network error while generating drafts.");
    } finally {
      setLoading(false);
    }
  };

  const submitOutcome = async () => {
    setOutcomeStatus("Saving outcome...");
    const response = await fetch("/api/outcomes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...outcomeForm,
        impressions: Number(outcomeForm.impressions),
        comments: Number(outcomeForm.comments),
        saves: Number(outcomeForm.saves),
      }),
    });
    setOutcomeStatus(response.ok ? "Outcome saved." : "Outcome save failed.");
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-10">
      <h1 className="text-3xl font-semibold tracking-tight">
        Daily Brief and Drafts
      </h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Answer five prompts, then generate three post options grounded in current
        sources.
      </p>

      <section className="grid gap-4 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
        <label className="grid gap-1">
          <span className="text-sm font-medium">Date</span>
          <input
            type="date"
            value={form.briefDate}
            onChange={(event) => updateField("briefDate", event.target.value)}
            className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <PromptField
          label="What are you building right now?"
          value={form.whatBuilding}
          onChange={(value) => updateField("whatBuilding", value)}
        />
        <PromptField
          label="Key lesson from recent work"
          value={form.keyLesson}
          onChange={(value) => updateField("keyLesson", value)}
        />
        <PromptField
          label="A strong opinion you can defend"
          value={form.strongOpinion}
          onChange={(value) => updateField("strongOpinion", value)}
        />
        <PromptField
          label="Target audience for this post"
          value={form.targetAudience}
          onChange={(value) => updateField("targetAudience", value)}
        />
        <PromptField
          label="Preferred CTA style"
          value={form.preferredCta}
          onChange={(value) => updateField("preferredCta", value)}
        />

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => void run("/api/drafts/generate")}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {loading ? "Generating..." : "Research and Draft"}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void run("/api/drafts/regenerate")}
            className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Regenerate Alternatives
          </button>
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </section>

      {data ? (
        <>
          <section className="grid gap-3 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
            <h2 className="text-xl font-semibold">Research Context</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Day: <span className="capitalize">{data.strategyDay}</span>
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Query: {data.query}
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {data.sources.map((source) => (
                <article
                  key={source.url}
                  className="rounded-md border border-zinc-200 p-3 text-sm dark:border-zinc-700"
                >
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium underline"
                  >
                    {source.title}
                  </a>
                  <p className="mt-2 text-zinc-600 dark:text-zinc-300">
                    {source.snippet}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    Relevance score: {source.score.toFixed(2)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-3">
            <h2 className="text-xl font-semibold">Draft Review (3 options)</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {data.options.map((option) => (
                <article
                  key={`${option.position}-${option.hook}`}
                  className="flex flex-col gap-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-700"
                >
                  <p className="text-xs uppercase tracking-wide text-zinc-500">
                    Option {option.position}: {option.angle}
                  </p>
                  <p className="font-medium">{option.hook}</p>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">{option.body}</p>
                  <p className="text-sm">{option.cta}</p>
                  <p className="text-xs text-zinc-500">
                    {option.hashtags.join(" ")} | confidence{" "}
                    {option.confidenceScore.toFixed(2)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="grid gap-3 rounded-lg border border-zinc-200 p-5 dark:border-zinc-800">
            <h2 className="text-xl font-semibold">Post Outcome Capture</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Add post metrics after publishing so next-week strategy can improve.
            </p>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Draft option</span>
              <select
                value={outcomeForm.draftOptionId}
                onChange={(event) =>
                  setOutcomeForm((current) => ({
                    ...current,
                    draftOptionId: event.target.value,
                  }))
                }
                className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              >
                {data.options.map((option) => (
                  <option key={option.id ?? option.position} value={option.id}>
                    Option {option.position} - {option.angle}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-3 md:grid-cols-3">
              <MetricField
                label="Impressions"
                value={outcomeForm.impressions}
                onChange={(value) =>
                  setOutcomeForm((current) => ({ ...current, impressions: value }))
                }
              />
              <MetricField
                label="Comments"
                value={outcomeForm.comments}
                onChange={(value) =>
                  setOutcomeForm((current) => ({ ...current, comments: value }))
                }
              />
              <MetricField
                label="Saves"
                value={outcomeForm.saves}
                onChange={(value) =>
                  setOutcomeForm((current) => ({ ...current, saves: value }))
                }
              />
            </div>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Notes</span>
              <textarea
                value={outcomeForm.notes}
                onChange={(event) =>
                  setOutcomeForm((current) => ({
                    ...current,
                    notes: event.target.value,
                  }))
                }
                rows={2}
                className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
              />
            </label>
            <button
              type="button"
              onClick={() => void submitOutcome()}
              className="w-fit rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
            >
              Save Outcome
            </button>
            <p className="text-xs text-zinc-500">{outcomeStatus}</p>
          </section>
        </>
      ) : null}
    </main>
  );
}

function MetricField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="grid gap-1">
      <span className="text-sm font-medium">{label}</span>
      <input
        type="number"
        min={0}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />
    </label>
  );
}

function PromptField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1">
      <span className="text-sm font-medium">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={2}
        className="rounded-md border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
      />
    </label>
  );
}
