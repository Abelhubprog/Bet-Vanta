import { apiClient } from "./client";

export async function generateFrame(betId: string) {
  return apiClient("/frames/generate", { method: "POST", body: { betId } });
}
