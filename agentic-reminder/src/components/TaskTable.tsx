'use client';

import { Task } from "@/lib/types";
import { formatDueDate, formatShortDate } from "@/lib/task-agent";
import clsx from "clsx";

type TaskTableProps = {
  tasks: Task[];
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

const getStatusLabel = (task: Task, todayKey: string, now: Date) => {
  if (task.completedAt) {
    return "Complete";
  }

  if (task.remindedOn.includes(todayKey)) {
    return "Reminded";
  }

  const dueDate = new Date(task.dueDate);
  const isToday = task.dueDate.slice(0, 10) === todayKey;

  if (isToday) {
    return "Due today";
  }

  return dueDate > now ? "Upcoming" : "Past due";
};

const statusClassNames = (task: Task, todayKey: string, now: Date) =>
  clsx(
    "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium",
    {
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300":
        task.completedAt,
      "bg-sky-100 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300":
        !task.completedAt && task.remindedOn.includes(todayKey),
      "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300":
        !task.completedAt && !task.remindedOn.includes(todayKey) && task.dueDate.slice(0, 10) === todayKey,
      "bg-slate-200 text-slate-700 dark:bg-slate-500/10 dark:text-slate-300":
        new Date(task.dueDate) > now,
      "bg-rose-100 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300":
        new Date(task.dueDate) < now && !task.completedAt,
    },
  );

export const TaskTable = ({ tasks, onComplete, onDelete }: TaskTableProps) => {
  const now = new Date();
  const todayKey = now.toISOString().slice(0, 10);

  const sortedTasks = [...tasks].sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/70">
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-700">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Task queue
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            The agent will monitor everything here and remind you when it&apos;s due.
          </p>
        </div>
      </div>

      {sortedTasks.length === 0 ? (
        <div className="px-5 py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
          No tasks yet. Add something to get the agent going.
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200 text-sm dark:divide-zinc-700">
          {sortedTasks.map((task) => {
            return (
              <li
                key={task.id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                      {task.title}
                    </span>
                    <span className={statusClassNames(task, todayKey, now)}>
                      {getStatusLabel(task, todayKey, now)}
                    </span>
                  </div>
                  {task.details ? (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{task.details}</p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Due: {formatDueDate(task.dueDate)}</span>
                    {task.remindedOn.length > 0 ? (
                      <span>
                        Reminded:{" "}
                        {task.remindedOn.map((dateKey) => formatShortDate(dateKey)).join(", ")}
                      </span>
                    ) : (
                      <span>Reminders: none yet</span>
                    )}
                    {task.completedAt ? (
                      <span>Completed: {formatDueDate(task.completedAt)}</span>
                    ) : null}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onComplete(task.id)}
                    className="rounded-xl border border-transparent bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    Mark done
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(task.id)}
                    className="rounded-xl border border-transparent bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
