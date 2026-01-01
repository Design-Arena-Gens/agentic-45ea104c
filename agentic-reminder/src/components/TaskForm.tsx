'use client';

import { FormEvent, useState } from "react";

type TaskFormProps = {
  onCreate: (payload: { title: string; details?: string; dueDate: string }) => void;
};

const toLocalDateInput = (date: Date) => date.toISOString().slice(0, 10);
const toLocalTimeInput = (date: Date) => date.toTimeString().slice(0, 5);

const combineToIso = (datePart: string, timePart: string) => {
  const [hours, minutes] = timePart.split(":").map((value) => Number.parseInt(value, 10));
  const date = new Date(datePart);
  date.setHours(hours ?? 0, minutes ?? 0, 0, 0);
  return date.toISOString();
};

export const TaskForm = ({ onCreate }: TaskFormProps) => {
  const now = new Date();
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [datePart, setDatePart] = useState(toLocalDateInput(now));
  const [timePart, setTimePart] = useState(toLocalTimeInput(now));
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) {
      setError("Add a short title so the agent knows what to remind you about.");
      return;
    }

    const isoDueDate = combineToIso(datePart, timePart);
    onCreate({
      title: title.trim(),
      details: details.trim() ? details.trim() : undefined,
      dueDate: isoDueDate,
    });

    setTitle("");
    setDetails("");
    setDatePart(toLocalDateInput(now));
    setTimePart(toLocalTimeInput(now));
    setError(null);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-zinc-200 bg-white/80 p-5 backdrop-blur transition hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900/70 dark:hover:border-zinc-500"
    >
      <div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Plan a new task
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Give the agent fresh work—tasks added here will be checked automatically.
        </p>
      </div>

      <div className="space-y-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Task title
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Send the weekly report"
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-700/40"
          />
        </label>
      </div>

      <div className="space-y-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Details (optional)
          <textarea
            value={details}
            onChange={(event) => setDetails(event.target.value)}
            placeholder="Add any context the agent should mention."
            className="min-h-[80px] rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-700/40"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Due date
          <input
            type="date"
            value={datePart}
            onChange={(event) => setDatePart(event.target.value)}
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-700/40"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-200">
          Due time
          <input
            type="time"
            value={timePart}
            onChange={(event) => setTimePart(event.target.value)}
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-base text-zinc-900 shadow-sm focus:border-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-200 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500 dark:focus:ring-zinc-700/40"
          />
        </label>
      </div>

      {error ? <p className="text-sm text-red-500">{error}</p> : null}

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-zinc-700 active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Queue task for the agent
      </button>
    </form>
  );
};
