import "react-native-get-random-values";
import "react-native-url-polyfill/auto";
import { Buffer } from "buffer";
// @ts-ignore
if (!(global as any).Buffer) (global as any).Buffer = Buffer;

import { Stack, useRouter } from "expo-router";
import { QueryClient, QueryClientProvider, onlineManager, focusManager } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useEffect, useState } from "react";
import { getJWT } from "../src/auth/jwt";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NetworkBanner } from "../src/components/NetworkBanner";
import { useNetInfo } from "@react-native-community/netinfo";
import { initSentry } from "../src/telemetry/sentry";

onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(!!state.isConnected);
  });
});

function onAppStateChange(status: string) {
  if (Platform.OS !== "web") {
    focusManager.setFocused(status === "active");
  }
}

const client = new QueryClient();

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const net = useNetInfo();
  const router = useRouter();
  useEffect(() => {
    const sub = AppState.addEventListener("change", onAppStateChange);
    initSentry();
    (async () => {
      const jwt = await getJWT();
      if (!jwt) {
        router.replace("/login");
      }
      setReady(true);
    })();
    return () => sub.remove();
  }, []);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={client}>
        <StatusBar style="light" />
        <NetworkBanner />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="login" />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
import "react-native-gesture-handler";
