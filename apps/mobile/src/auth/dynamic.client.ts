import { Alert } from "react-native";
import Constants from "expo-constants";
import { getJWT, setJWT, clearJWT } from "./jwt";

type DynamicClient = {
  isReady: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  getToken: () => Promise<string | null>;
};

function requireEnv(name: string): string {
  const v = (Constants.expoConfig?.extra as any)?.[name] ?? process.env[name] ?? (global as any)[name];
  const env = (process.env as any)[name] ?? v;
  if (!env || String(env).length === 0) {
    throw new Error(`${name} is required. Set it in .env and rebuild.`);
  }
  return String(env);
}

export function createDynamicClient(): DynamicClient {
  // Validate required envs early
  const dynamicEnvId = process.env.EXPO_PUBLIC_DYNAMIC_ENV_ID;
  const apiBase = process.env.EXPO_PUBLIC_API_BASE;
  if (!dynamicEnvId || !apiBase) {
    const missing = [
      !dynamicEnvId ? "EXPO_PUBLIC_DYNAMIC_ENV_ID" : null,
      !apiBase ? "EXPO_PUBLIC_API_BASE" : null
    ].filter(Boolean);
    Alert.alert(
      "Configuration Error",
      `Missing env: ${missing.join(", ")}. Update apps/mobile/.env and rebuild.`,
    );
    throw new Error(`Missing required env: ${missing.join(", ")}`);
  }

  // Lightweight client that expects server to issue JWT after Dynamic auth flow.
  // The actual Dynamic RN SDK wiring can be added behind this interface without changing consumers.
  return {
    isReady: true,
    async login() {
      // In MVP, we call Workers auth endpoint to start login (assumes a device-bound flow or embedded wallet already provisioned).
      // If Workers isn't available yet, gate with a clear error.
      const base = requireEnv("EXPO_PUBLIC_API_BASE");
      const url = `${base.replace(/\/$/, "")}/auth/dynamic/jwt/verify`;
      try {
        const res = await fetch(url, { method: "POST" });
        if (!res.ok) throw new Error(`Auth failed: ${res.status}`);
        const data = (await res.json()) as { token: string };
        if (!data?.token) throw new Error("No token returned from server");
        await setJWT(data.token);
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        Alert.alert("Login failed", msg);
        throw new Error(msg);
      }
    },
    async logout() {
      await clearJWT();
    },
    async getToken() {
      return await getJWT();
    }
  };
}
