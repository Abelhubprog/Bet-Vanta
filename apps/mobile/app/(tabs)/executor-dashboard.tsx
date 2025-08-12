import { View, Text } from "react-native";
import { Header } from "../../src/components/Header";
import { Card, Button } from "@ui";

export default function ExecutorDashboard() {
  return (
    <View className="flex-1 bg-background">
      <Header title="Executor" subtitle="Stake & live queue" />
      <View className="p-4 gap-4">
        <Card title="Capacity" description="Collateral & thresholds">
          <Text className="text-text/60">Stake: — • Capacity: —</Text>
        </Card>
        <Card title="Queue">
          <Text className="text-text/60">No requests available.</Text>
          <Button title="Refresh" className="mt-3" />
        </Card>
      </View>
    </View>
  );
}
