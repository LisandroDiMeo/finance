import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/src/components/ui/Card";
import { formatCurrency } from "@/src/utils/currency";
import type { MonthlyComparison } from "@/src/db/repositories/analyticsRepo";

const FALLBACK_COLORS = [
  "#F97316", "#3B82F6", "#22C55E", "#EF4444", "#A855F7",
  "#EC4899", "#14B8A6", "#F59E0B",
];

interface CategoryComparisonChartProps {
  data: MonthlyComparison[];
}

export function CategoryComparisonChart({ data }: CategoryComparisonChartProps) {
  if (data.length === 0) {
    return (
      <Card className="mx-4 mb-4">
        <Text className="font-sans-semibold text-base text-stone-900 mb-3">
          vs Previous Period
        </Text>
        <View className="items-center py-6">
          <Ionicons name="git-compare-outline" size={32} color="#D6D3D1" />
          <Text className="font-sans text-sm text-stone-400 mt-2">
            No comparison data available
          </Text>
        </View>
      </Card>
    );
  }

  const maxAmount = Math.max(...data.flatMap((d) => [d.current_total, d.previous_total]), 1);
  const displayData = data.slice(0, 8);

  return (
    <Card className="mx-4 mb-4">
      <Text className="font-sans-semibold text-base text-stone-900 mb-4">
        vs Previous Period
      </Text>

      <View style={{ gap: 14 }}>
        {displayData.map((d, i) => {
          const color = d.category_color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length];
          const currentWidth = Math.max((d.current_total / maxAmount) * 100, 2);
          const previousWidth = Math.max((d.previous_total / maxAmount) * 100, 2);
          const changeColor =
            d.change_percent > 5 ? "#EF4444" : d.change_percent < -5 ? "#22C55E" : "#78716C";
          const changeSign = d.change_percent > 0 ? "+" : "";

          return (
            <View key={d.category_name + i}>
              <View className="flex-row items-center justify-between mb-1.5">
                <View className="flex-row items-center flex-1">
                  {d.category_icon && (
                    <Ionicons name={d.category_icon as any} size={14} color={color} style={{ marginRight: 4 }} />
                  )}
                  <Text className="font-sans-medium text-sm text-stone-900" numberOfLines={1}>
                    {d.category_name}
                  </Text>
                </View>
                {d.previous_total > 0 && (
                  <View
                    className="px-1.5 py-0.5 rounded"
                    style={{ backgroundColor: changeColor + "15" }}
                  >
                    <Text
                      className="font-sans-semibold text-xs"
                      style={{ color: changeColor }}
                    >
                      {changeSign}{d.change_percent.toFixed(0)}%
                    </Text>
                  </View>
                )}
              </View>

              {/* Current period bar */}
              <View className="flex-row items-center mb-1">
                <View
                  className="h-3 rounded-full"
                  style={{ width: `${currentWidth}%`, backgroundColor: color }}
                />
                <Text className="font-sans text-xs text-stone-600 ml-2">
                  {formatCurrency(d.current_total)}
                </Text>
              </View>

              {/* Previous period bar */}
              <View className="flex-row items-center">
                <View
                  className="h-3 rounded-full"
                  style={{ width: `${previousWidth}%`, backgroundColor: color, opacity: 0.3 }}
                />
                <Text className="font-sans text-xs text-stone-400 ml-2">
                  {formatCurrency(d.previous_total)}
                </Text>
              </View>
            </View>
          );
        })}
      </View>

      {/* Legend */}
      <View className="flex-row justify-center mt-4" style={{ gap: 16 }}>
        <View className="flex-row items-center">
          <View className="w-3 h-3 rounded-sm bg-primary mr-1.5" />
          <Text className="font-sans text-xs text-stone-500">Current</Text>
        </View>
        <View className="flex-row items-center">
          <View className="w-3 h-3 rounded-sm bg-primary mr-1.5" style={{ opacity: 0.3 }} />
          <Text className="font-sans text-xs text-stone-500">Previous</Text>
        </View>
      </View>
    </Card>
  );
}
