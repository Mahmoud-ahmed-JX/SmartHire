/**
 * DataContext.tsx
 *
 * Holds the candidate's "saved jobs" state, backed by the real backend
 * (GET/POST/DELETE /candidate/saved-jobs). localStorage is no longer the
 * source of truth — the server is.
 *
 * The public shape (savedJobIds / toggleSaveJob / isJobSaved) is unchanged
 * so the consuming pages (JobsList, JobDetails, SavedJobs) keep working.
 */

import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { api } from "../services/api";
import { ENDPOINTS } from "../services/endpoints";
import { useAuth } from "./AuthContext";

interface DataContextValue {
  savedJobIds: Set<string>;
  toggleSaveJob: (id: string) => void;
  isJobSaved: (id: string) => boolean;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const isCandidate = isAuthenticated && user?.role === "Candidate";

  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());

  // Load the candidate's saved jobs from the backend whenever they sign in.
  useEffect(() => {
    if (!isCandidate) {
      setSavedJobIds(new Set());
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const jobs = await api.get<{ id: string }[]>(ENDPOINTS.CANDIDATE.SAVED_JOBS);
        if (!cancelled) setSavedJobIds(new Set((jobs ?? []).map((j) => j.id)));
      } catch {
        if (!cancelled) setSavedJobIds(new Set());
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isCandidate]);

  const toggleSaveJob = useCallback(
    (id: string) => {
      if (!isCandidate) return;

      const wasSaved = savedJobIds.has(id);

      // Optimistic update — flip immediately for a responsive UI.
      setSavedJobIds((prev) => {
        const next = new Set(prev);
        if (wasSaved) next.delete(id);
        else next.add(id);
        return next;
      });

      const request = wasSaved
        ? api.delete(ENDPOINTS.CANDIDATE.SAVED_JOB(id))
        : api.post(ENDPOINTS.CANDIDATE.SAVED_JOB(id));

      // Revert on failure so the UI stays consistent with the server.
      request.catch(() => {
        setSavedJobIds((prev) => {
          const next = new Set(prev);
          if (wasSaved) next.add(id);
          else next.delete(id);
          return next;
        });
      });
    },
    [isCandidate, savedJobIds]
  );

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
