import { apiClient } from "./client";

export async function createTeam(input: { name: string; wallet: string }) {
  return apiClient("/admin/team/create", { method: "POST", body: input });
}
