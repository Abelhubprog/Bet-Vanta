import { View, Text, Alert } from "react-native";
import { useRouter } from "expo-router";
import { createDynamicClient } from "../src/auth/dynamic.client";
import { getPublicKeyBase58 } from "../src/wallet";
import { Button } from "@ui";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Login() {
  const router = useRouter();

  async function onConnect() {
    try {
      const dyn = createDynamicClient();
      await dyn.login();
      const pub = await getPublicKeyBase58();
      Alert.alert("Connected", `Wallet: ${pub.slice(0, 4)}…${pub.slice(-4)}`);
      router.replace("/(tabs)");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      Alert.alert("Login error", msg);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-text text-3xl font-bold mb-2">BetVanta</Text>
        <Text className="text-text/70 mb-10 text-center">Mobile-first Solana betting with secure embedded wallet</Text>
        <Button title="Connect Embedded Wallet" onPress={onConnect} className="w-full" />
        <Text className="text-text/60 text-xs mt-3">Powered by Dynamic.xyz</Text>
      </View>
    </SafeAreaView>
  );
}
