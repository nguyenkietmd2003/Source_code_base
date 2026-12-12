import { useQuery } from "@tanstack/react-query";
import { fetchReadiness } from "./fetch-readiness";
import { systemStatusKeys } from "./system-status-keys";

const REFRESH_INTERVAL_MS = 30_000;

export function useReadiness() {
  return useQuery({
    queryKey: systemStatusKeys.readiness(),
    queryFn: fetchReadiness,
    refetchInterval: REFRESH_INTERVAL_MS,
  });
}
