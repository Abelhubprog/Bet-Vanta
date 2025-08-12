import { apiClient } from "./client";

// Type for active picks response
export interface ActivePicksResponse {
  picks: Array<{
    id: string;
    label: string;
    result?: "won" | "lost" | "pending";
  }>;
}

/**
 * Fetches active picks from backend.
 * Returns ActivePicksResponse or throws error.
 */
export async function fetchActivePicks(): Promise<ActivePicksResponse> {
  const res = await apiClient("/vanta-picks/active");
  if (!res || !Array.isArray(res.picks)) {
    throw new Error("Invalid picks response");
  }
  return res;
}
