import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-6 py-12">
      <h1 className="text-4xl font-semibold tracking-tight">
        LinkedIn Content Tool
      </h1>
      <p className="max-w-2xl text-zinc-700 dark:text-zinc-300">
        Create three grounded LinkedIn drafts every day from guided inputs,
        current web trends, and your editable weekly strategy.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/daily"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          Start Daily Draft
        </Link>
        <Link
          href="/strategy"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Edit Weekly Strategy
        </Link>
      </div>
    </main>
  );
}
