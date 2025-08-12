import { View, Text, Alert } from "react-native";
import { getPublicKeyBase58 } from "../../src/wallet";
import { useEffect, useState } from "react";
import { createDynamicClient } from "../../src/auth/dynamic.client";
import { Header } from "../../src/components/Header";
import { Card, Button } from "@ui";

export default function Profile() {
  const [pub, setPub] = useState<string>("");
  useEffect(() => {
    getPublicKeyBase58().then(setPub).catch(() => setPub(""));
  }, []);
  async function logout() {
    await createDynamicClient().logout();
    Alert.alert("Logged out");
  }
  return (
    <View className="flex-1 bg-background">
      <Header title="Profile" />
      <View className="p-4 gap-4">
        <Card title="Wallet">
          <Text className="text-text/80">{pub ? `${pub.slice(0, 6)}…${pub.slice(-4)}` : "—"}</Text>
        </Card>
        <Button title="Logout" variant="destructive" onPress={logout} className="self-start" />
      </View>
    </View>
  );
}
