import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  ReactNode,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiSync } from "@/lib/api";
import { useAuth } from "@/context/auth";
import type { SyncData } from "@/types";

interface ContentContextType {
  data: SyncData | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
}

const ContentContext = createContext<ContentContextType | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const { auth } = useAuth();
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery<SyncData>({
    queryKey: ["sync", auth?.token],
    queryFn: () => apiSync(auth!),
    enabled: !!auth,
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
    retry: 2,
  });

  // Re-sync whenever the app comes back to the foreground (user switches apps on TV).
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  useEffect(() => {
    if (!auth) return;
    const sub = AppState.addEventListener("change", (next) => {
      if (appStateRef.current !== "active" && next === "active") {
        queryClient.invalidateQueries({ queryKey: ["sync", auth.token] });
      }
      appStateRef.current = next;
    });
    return () => sub.remove();
  }, [auth, queryClient]);

  return (
    <ContentContext.Provider value={{ data: data ?? null, isLoading, isError, refetch }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent(): ContentContextType {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be inside ContentProvider");
  return ctx;
}
