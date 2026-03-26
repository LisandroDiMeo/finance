import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/src/components/ui/Card";
import { formatCurrency } from "@/src/utils/currency";
import type { TopMerchant } from "@/src/db/repositories/analyticsRepo";

interface TopSpendingListProps {
  data: TopMerchant[];
}

export function TopSpendingList({ data }: TopSpendingListProps) {
  if (data.length === 0) {
    return (
      <Card className="mx-4 mb-4">
        <Text className="font-sans-semibold text-base text-stone-900 mb-3">
          Top Spending
        </Text>
        <View className="items-center py-6">
          <Ionicons name="list-outline" size={32} color="#D6D3D1" />
          <Text className="font-sans text-sm text-stone-400 mt-2">
            No spending data for this period
          </Text>
        </View>
      </Card>
    );
  }

  const maxAmount = data[0]?.total ?? 1;

  return (
    <Card className="mx-4 mb-4">
      <Text className="font-sans-semibold text-base text-stone-900 mb-3">
        Top Spending
      </Text>

      <View style={{ gap: 12 }}>
        {data.slice(0, 10).map((item, i) => {
          const barWidth = Math.max((item.total / maxAmount) * 100, 5);
          return (
            <View key={item.description + i}>
              <View className="flex-row items-center justify-between mb-1">
                <View className="flex-row items-center flex-1">
                  <Text className="font-sans-semibold text-xs text-stone-400 w-5">
                    {i + 1}
                  </Text>
                  <Text
                    className="font-sans-medium text-sm text-stone-900 flex-1"
                    numberOfLines={1}
                  >
                    {item.description}
                  </Text>
                </View>
                <Text className="font-sans-bold text-sm text-stone-900 ml-2">
                  {formatCurrency(item.total)}
                </Text>
              </View>
              <View className="flex-row items-center ml-5">
                <View className="flex-1 h-2 bg-stone-100 rounded-full overflow-hidden">
                  <View
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${barWidth}%` }}
                  />
                </View>
                <Text className="font-sans text-xs text-stone-400 ml-2 w-12 text-right">
                  {item.count}x
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </Card>
  );
}
