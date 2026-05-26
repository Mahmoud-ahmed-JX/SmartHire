/**
 * useApiData.ts
 *
 * Generic hook for fetching data from the backend.
 * Fetches data from the SmartHire backend API.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useApiData<Campaign[]>(ENDPOINTS.HR.CAMPAIGNS);
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "../services/api";

export interface ApiState<T> {
  data: T | undefined;
  loading: boolean;
  error: string | null;
}

/**
 * Fetches data from a single endpoint on mount.
 * Pass `enabled = false` to skip the request until you're ready.
 */
export function useApiData<T>(
  endpoint: string,
  options: { enabled?: boolean } = {}
) {
  const { enabled = true } = options;
  const [state, setState] = useState<ApiState<T>>({ data: undefined, loading: true, error: null });
  // Track if mounted to avoid state updates after unmount
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!enabled) return;
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const data = await api.get<T>(endpoint);
      if (mountedRef.current) setState({ data, loading: false, error: null });
    } catch (err) {
      if (mountedRef.current)
        setState({ data: undefined, loading: false, error: err instanceof Error ? err.message : "Failed to load" });
    }
  }, [endpoint, enabled]);

  useEffect(() => {
    mountedRef.current = true;
    fetchData();
    return () => { mountedRef.current = false; };
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

/**
 * Mutations — post/put/patch/delete with loading and error tracking.
 *
 * Usage:
 *   const { mutate, loading } = useMutation<Campaign>(
 *     (data) => api.post(ENDPOINTS.HR.CAMPAIGNS, data)
 *   );
 */
export function useMutation<TResult = void, TInput = unknown>(
  mutationFn: (input: TInput) => Promise<TResult>
) {
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const mutate = useCallback(async (input: TInput): Promise<TResult | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await mutationFn(input);
      return result;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Request failed";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, [mutationFn]);

  return { mutate, loading, error };
}
