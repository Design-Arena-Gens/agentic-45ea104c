'use client';

import { AgentLogEntry } from "@/lib/types";
import clsx from "clsx";

type AgentLogProps = {
  entries: AgentLogEntry[];
  onClear: () => void;
};

const logTone = (level: AgentLogEntry["level"]) =>
  clsx("rounded-xl px-3 py-2 text-sm shadow-sm", {
    "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300":
      level === "success",
    "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900": level === "info",
    "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300":
      level === "warning",
  });

const formatTimestamp = (value: string) =>
  new Date(value).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

export const AgentLog = ({ entries, onClear }: AgentLogProps) => (
  <div className="flex h-full flex-col gap-4 rounded-2xl border border-zinc-200 bg-white/80 p-5 backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/70">
    <div className="flex items-center justify-between gap-2">
      <div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Agent feed
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Live log of every reminder sent and status update.
        </p>
      </div>
      <button
        type="button"
        onClick={onClear}
        className="rounded-xl border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-600 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
      >
        Clear log
      </button>
    </div>

    <div className="grid gap-3 overflow-y-auto">
      {entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-300 px-4 py-6 text-sm text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          No activity yet. Once the agent finds tasks due today, reminders will appear here.
        </p>
      ) : (
        entries
          .slice()
          .reverse()
          .map((entry) => (
            <div key={entry.id} className={logTone(entry.level)}>
              <div className="flex items-center justify-between text-xs uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                <span>{entry.level}</span>
                <span>{formatTimestamp(entry.timestamp)}</span>
              </div>
              <p className="pt-1 text-sm text-zinc-900 dark:text-zinc-900/80">{entry.message}</p>
            </div>
          ))
      )}
    </div>
  </div>
);
