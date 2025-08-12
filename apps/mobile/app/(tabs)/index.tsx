import { View, Text } from "react-native";
import { useEffect, useState } from "react";
import { getPublicKeyBase58 } from "../../src/wallet";
import { Header } from "../../src/components/Header";
import { Card, Button } from "@ui";

export default function Dashboard() {
  const [pub, setPub] = useState<string>("");
  useEffect(() => {
    getPublicKeyBase58().then(setPub).catch(() => setPub(""));
  }, []);
  return (
    <View className="flex-1 bg-background">
      <Header title="Dashboard" subtitle="Overview and quick actions" />
      <View className="p-4 gap-4">
        <Card title="Wallet" description="Connected public key">
          <Text className="text-text/80">{pub ? `${pub.slice(0, 6)}…${pub.slice(-4)}` : "—"}</Text>
        </Card>
        <Card title="Quick Actions">
          <View className="flex-row gap-3">
            <Button title="Place Bet" className="flex-1" />
            <Button title="Deposit" variant="secondary" className="flex-1" />
          </View>
        </Card>
      </View>
    </View>
  );
}
