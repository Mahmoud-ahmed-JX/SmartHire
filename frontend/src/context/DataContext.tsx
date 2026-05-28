/**
 * DataContext.tsx
 *
 * Manages client-side UI state only.
 * All server data is fetched directly in each page using useApiData().
 *
 * This context handles:
 * - Saved jobs (client-only toggle state, persisted to localStorage)
 *
 * Notifications, campaigns, assessments, etc. are fetched directly
 * in their respective pages/layouts via the API.
 */

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";

interface DataContextValue {
  savedJobIds: Set<string>;
  toggleSaveJob: (id: string) => void;
  isJobSaved: (id: string) => boolean;
}

const DataContext = createContext<DataContextValue | null>(null);

const STORAGE_KEY = "smarthire_saved_jobs";

function loadSaved(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(loadSaved);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...savedJobIds]));
  }, [savedJobIds]);

  const toggleSaveJob = useCallback((id: string) => {
    setSavedJobIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const isJobSaved = useCallback((id: string) => savedJobIds.has(id), [savedJobIds]);

  return (
    <DataContext.Provider value={{ savedJobIds, toggleSaveJob, isJobSaved }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
