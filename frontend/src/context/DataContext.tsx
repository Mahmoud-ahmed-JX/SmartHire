/**
 * DataContext.tsx
 *
 * Manages client-side UI state only.
 * All server data is fetched directly in each page using useApiData().
 *
 * This context handles:
 * - Saved jobs (client-only toggle state)
 *
 * Notifications, campaigns, assessments, etc. are fetched directly
 * in their respective pages/layouts via the API.
 */

import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface DataContextValue {
  savedJobIds: Set<string>;
  toggleSaveJob: (id: string) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());

  const toggleSaveJob = useCallback((id: string) => {
    setSavedJobIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  return (
    <DataContext.Provider value={{ savedJobIds, toggleSaveJob }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used within DataProvider");
  return ctx;
}
