import { apiClient } from "./client";

// Types for bet payloads
export interface BetPayload {
  amount: number;
  picks: string[];
}

/**
 * Creates a new bet with the given payload.
 * Returns API response or throws error.
 */
export async function createBet(payload: BetPayload): Promise<any> {
  if (!payload.amount || !Array.isArray(payload.picks) || payload.picks.length === 0) {
    throw new Error("Invalid bet payload: amount and picks required.");
  }
  return apiClient("/bets/create", { method: "POST", body: payload });
}


/**
 * Accepts a bet by ID.
 */
export async function acceptBet(id: string): Promise<any> {
  if (!id) throw new Error("Bet ID required");
  return apiClient("/bets/accept", { method: "POST", body: { id } });
}

/**
 * Resolves a bet with outcome.
 */
export async function resolveBet(id: string, outcome: string): Promise<any> {
  if (!id || !outcome) throw new Error("Bet ID and outcome required");
  return apiClient("/bets/resolve", { method: "POST", body: { id, outcome } });
}
