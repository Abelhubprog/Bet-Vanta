import { useMutation } from "@tanstack/react-query";
import { View, Text, Alert } from "react-native";
import { apiClient } from "../../src/api/client";
import { VersionedTransaction } from "@solana/web3.js";
import { signAndSend } from "../../src/chain/solana";
import { Header } from "../../src/components/Header";
import { Card, Button, Input } from "@ui";

export default function PlaceBet() {
  const m = useMutation({
    mutationFn: async () => {
      const res = await apiClient("/bets/create", { method: "POST", body: { amount: 1.0, picks: [] } });
      if (!res?.txBase64) throw new Error("Server did not return txBase64");
      const tx = VersionedTransaction.deserialize(Buffer.from(res.txBase64, "base64"));
      const sig = await signAndSend(tx);
      return sig;
    },
    onSuccess: (sig) => Alert.alert("Bet placed", String(sig))
  });

  return (
    <View className="flex-1 bg-background">
      <Header title="Place Bet" subtitle="Max 3 picks per bet" />
      <View className="p-4 gap-4">
        <Card title="Basket" description="Selected picks">
          <Text className="text-text/60">No picks yet. Choose from VantaPicks.</Text>
        </Card>
        <Card title="Amount">
          <Input placeholder="Amount in USDC" keyboardType="decimal-pad" />
        </Card>
        <Button title={m.isPending ? "Placing…" : "Place Bet"} onPress={() => m.mutate()} />
      </View>
    </View>
  );
}
