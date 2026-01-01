'use client';

import { AgentLog } from "@/components/AgentLog";
import { TaskForm } from "@/components/TaskForm";
import { TaskTable } from "@/components/TaskTable";
import { usePersistentState } from "@/hooks/usePersistentState";
import { SAMPLE_TASKS } from "@/lib/sample-data";
import { getNextMidnight, msUntil, runAgent } from "@/lib/task-agent";
import { AgentLogEntry, AgentRunResult, Task } from "@/lib/types";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type AgentStatus = "idle" | "running" | "sleeping";

const LOG_LIMIT = 150;

export default function Home() {
  const [tasks, setTasks] = usePersistentState<Task[]>("agentic.reminder.tasks", SAMPLE_TASKS);
  const [logs, setLogs] = usePersistentState<AgentLogEntry[]>("agentic.reminder.logs", []);
  const [lastRunAt, setLastRunAt] = useState<string | null>(null);
  const [nextRunAt, setNextRunAt] = useState<string | null>(null);
  const [agentStatus, setAgentStatus] = useState<AgentStatus>("idle");
  const [lastSummary, setLastSummary] = useState<AgentRunResult | null>(null);
  const schedulerRef = useRef<number | null>(null);
  const bootstrapped = useRef(false);

  const appendLog = useCallback(
    (entries: AgentLogEntry | AgentLogEntry[]) => {
      const normalized = Array.isArray(entries) ? entries : [entries];
      setLogs((current) => {
        const merged = [...current, ...normalized];
        return merged.slice(-LOG_LIMIT);
      });
    },
    [setLogs],
  );

  const executeAgent = useCallback(
    (trigger: string) => {
      const now = new Date();
      setAgentStatus("running");
      appendLog({
        id: `trigger-${now.getTime()}`,
        timestamp: now.toISOString(),
        level: "info",
        message: `Agent triggered (${trigger}).`,
      });

      setTasks((current) => {
        const { tasks: nextTasks, remindersSent, dueToday, alreadyHandled } = runAgent(
          current,
          now,
        );

        appendLog(
          remindersSent.map((entry) => ({
            ...entry,
            message:
              remindersSent.length === 1
                ? entry.message
                : `${entry.message} (${trigger})`,
          })),
        );

        setLastSummary({ dueToday, remindersSent, alreadyHandled });
        setLastRunAt(now.toISOString());
        setAgentStatus("sleeping");

        return nextTasks;
      });
    },
    [appendLog, setTasks],
  );

  const scheduleNextRun = useCallback(
    function scheduleNextRunInternal(from?: Date) {
      if (schedulerRef.current) {
        window.clearTimeout(schedulerRef.current);
      }

      const base = from ?? new Date();
      const target = getNextMidnight(base);
      setNextRunAt(target.toISOString());

      const delay = msUntil(target, base);
      schedulerRef.current = window.setTimeout(() => {
        executeAgent("scheduled daily sweep");
        scheduleNextRunInternal();
      }, Math.max(delay, 1_000));
    },
    [executeAgent],
  );

  useEffect(() => {
    if (!bootstrapped.current) {
      executeAgent("startup boot");
      scheduleNextRun();
      bootstrapped.current = true;
    }

    return () => {
      if (schedulerRef.current) {
        window.clearTimeout(schedulerRef.current);
      }
    };
  }, [executeAgent, scheduleNextRun]);

  const dueTodayCount = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    return tasks.filter((task) => task.dueDate.slice(0, 10) === todayKey).length;
  }, [tasks]);

  const handledTodayCount = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    return tasks.filter(
      (task) =>
        task.completedAt ||
        task.remindedOn.some((dateKey) => dateKey === todayKey),
    ).length;
  }, [tasks]);

  const agentHeadline = useMemo(() => {
    if (!lastSummary) {
      return "Agent booting up...";
    }

    if (lastSummary.dueToday.length === 0) {
      return "No tasks are due today.";
    }

    const outstanding =
      lastSummary.dueToday.filter(
        (task) =>
          !task.completedAt &&
          !task.remindedOn.includes(new Date().toISOString().slice(0, 10)),
      ).length;

    if (outstanding === 0) {
      return "Daily reminders handled. All due tasks have been touched.";
    }

    return `${outstanding} task${outstanding === 1 ? "" : "s"} still need attention today.`;
  }, [lastSummary]);

  const handleCreateTask = useCallback(
    (payload: { title: string; details?: string; dueDate: string }) => {
      const now = new Date();
      const newTask: Task = {
        id: crypto.randomUUID?.() ?? `task-${Math.random().toString(16).slice(2)}`,
        title: payload.title,
        details: payload.details,
        dueDate: payload.dueDate,
        remindedOn: [],
      };

      setTasks((current) => [...current, newTask]);
      appendLog({
        id: `task-added-${now.getTime()}`,
        timestamp: now.toISOString(),
        level: "info",
        message: `Task "${newTask.title}" added to the queue.`,
      });
      executeAgent("task added");
    },
    [appendLog, executeAgent, setTasks],
  );

  const handleCompleteTask = useCallback(
    (taskId: string) => {
      const now = new Date();
      setTasks((current) =>
        current.map((task) =>
          task.id === taskId ? { ...task, completedAt: now.toISOString() } : task,
        ),
      );
      appendLog({
        id: `task-complete-${now.getTime()}`,
        timestamp: now.toISOString(),
        level: "success",
        message: `Marked task as complete.`,
        context: { taskId },
      });
      executeAgent("task completion");
    },
    [appendLog, executeAgent, setTasks],
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      const now = new Date();
      let removedTask: Task | undefined;
      setTasks((current) => {
        removedTask = current.find((task) => task.id === taskId);
        return current.filter((task) => task.id !== taskId);
      });
      appendLog({
        id: `task-removed-${now.getTime()}`,
        timestamp: now.toISOString(),
        level: "warning",
        message: `Removed task "${removedTask?.title ?? taskId}".`,
      });
      executeAgent("task removal");
    },
    [appendLog, executeAgent, setTasks],
  );

  const handleClearLog = useCallback(() => {
    setLogs([]);
  }, [setLogs]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-100 via-white to-zinc-200 px-4 py-10 text-zinc-900 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 sm:px-8">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="flex flex-col gap-4 rounded-3xl border border-transparent bg-zinc-900 px-6 py-8 text-white shadow-2xl dark:bg-zinc-100 dark:text-zinc-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-white/70 dark:text-zinc-500">
              Daily reminder agent
            </p>
            <h1 className="text-3xl font-semibold sm:text-4xl">{agentHeadline}</h1>
          </div>
          <div className="flex flex-col items-start gap-2 text-sm sm:items-end">
            <span className="rounded-full bg-white/10 px-4 py-1 text-white/80 dark:bg-zinc-200 dark:text-zinc-800">
              Status: {agentStatus}
            </span>
            <span className="text-xs text-white/60 dark:text-zinc-600">
              Last run: {lastRunAt ? new Date(lastRunAt).toLocaleString() : "—"}
            </span>
            <span className="text-xs text-white/60 dark:text-zinc-600">
              Next run: {nextRunAt ? new Date(nextRunAt).toLocaleString() : "scheduled"}
            </span>
            <span className="text-xs text-white/60 dark:text-zinc-600">
              Today&apos;s workload: {handledTodayCount}/{dueTodayCount} handled
            </span>
          </div>
        </header>

        <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="flex flex-col gap-6">
            <TaskForm onCreate={handleCreateTask} />
            <TaskTable
              tasks={tasks}
              onComplete={handleCompleteTask}
              onDelete={handleDeleteTask}
            />
          </div>
          <AgentLog entries={logs} onClear={handleClearLog} />
        </section>
      </main>
    </div>
  );
}
