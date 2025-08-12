import { View, Text } from "react-native";
import { Header } from "../../src/components/Header";
import { Card, Button } from "@ui";

export default function Admin() {
  return (
    <View className="flex-1 bg-background">
      <Header title="Admin" subtitle="Manage teams and picks" />
      <View className="p-4 gap-4">
        <Card title="Teams">
          <Text className="text-text/60">No teams yet</Text>
          <Button title="Create Team" className="mt-3 self-start" />
        </Card>
      </View>
    </View>
  );
}
