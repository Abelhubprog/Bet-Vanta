import { useQuery } from "@tanstack/react-query";
import { View, Text, FlatList, RefreshControl } from "react-native";
import { apiClient } from "../../src/api/client";
import { Header } from "../../src/components/Header";
import { Card, Button, Badge } from "@ui";

type Pick = {
  id: string;
  sport_type: string;
  market_type: string;
  odds: number;
  match_time: string;
  team: string;
};

export default function VantaPicks() {
  const { data, isFetching, refetch } = useQuery({
    queryKey: ["vanta-picks"],
    queryFn: async (): Promise<Pick[]> => {
      const res = await apiClient("/vanta-picks/active");
      return res.items as Pick[];
    }
  });

  return (
    <View className="flex-1 bg-background">
      <Header title="VantaPicks" subtitle="Curated daily picks" />
      <FlatList
        className="px-4"
        contentContainerStyle={{ paddingVertical: 12, gap: 12 }}
        data={data ?? []}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
        renderItem={({ item }) => (
          <Card>
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-text font-semibold">{item.team}</Text>
              <Badge label={item.sport_type} />
            </View>
            <Text className="text-text/70 mb-1">{item.market_type} • Odds {item.odds}</Text>
            <Text className="text-text/60 text-xs">{new Date(item.match_time).toLocaleString()}</Text>
            <View className="mt-3 flex-row gap-3">
              <Button title="Add" variant="secondary" className="flex-1" />
              <Button title="Details" variant="outline" className="flex-1" />
            </View>
          </Card>
        )}
      />
    </View>
  );
}
