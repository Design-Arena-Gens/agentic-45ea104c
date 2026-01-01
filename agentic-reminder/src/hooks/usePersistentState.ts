'use client';

import { startTransition, useCallback, useEffect, useState } from "react";

type Initializer<T> = T | (() => T);

const readLocalStorage = <T,>(key: string): T | undefined => {
  if (typeof window === "undefined") {
    return undefined;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch (error) {
    console.warn("Failed to parse localStorage value", { key, error });
    return undefined;
  }
};

export const usePersistentState = <T,>(
  key: string,
  initialValue: Initializer<T>,
) => {
  const resolveInitial = () =>
    typeof initialValue === "function"
      ? (initialValue as () => T)()
      : initialValue;
  const [state, setState] = useState<T>(() => {
    if (typeof window === "undefined") {
      return resolveInitial();
    }

    const stored = readLocalStorage<T>(key);
    if (typeof stored !== "undefined") {
      return stored;
    }

    return resolveInitial();
  });

  useEffect(() => {
    const stored = readLocalStorage<T>(key);
    if (typeof stored === "undefined") {
      return;
    }

    startTransition(() => {
      setState(stored);
    });
  }, [key]);

  const setPersistentState = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next =
          typeof value === "function" ? (value as (prev: T) => T)(prev) : value;

        if (typeof window !== "undefined") {
          try {
            window.localStorage.setItem(key, JSON.stringify(next));
          } catch (error) {
            console.warn("Failed to persist state", { key, error });
          }
        }

        return next;
      });
    },
    [key],
  );

  return [state, setPersistentState] as const;
};
