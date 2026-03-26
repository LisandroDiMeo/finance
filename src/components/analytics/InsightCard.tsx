import { View, Text, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { AnalyticsData } from "@/src/db/repositories/analyticsRepo";
import { formatCurrency } from "@/src/utils/currency";

interface Insight {
  icon: string;
  color: string;
  text: string;
}

function generateInsights(data: AnalyticsData): Insight[] {
  const insights: Insight[] = [];
  const { summary, categorySpending, comparison, averageSpending } = data;

  // Top spending category
  if (categorySpending.length > 0) {
    const top = categorySpending[0];
    insights.push({
      icon: "trending-up",
      color: "#F97316",
      text: `Top expense: ${top.category_name} at ${formatCurrency(top.total)} (${top.percentage.toFixed(0)}%)`,
    });
  }

  // Savings rate
  if (summary.totalIncome > 0) {
    const rate = summary.savingsRate;
    if (rate > 20) {
      insights.push({
        icon: "checkmark-circle",
        color: "#22C55E",
        text: `Great savings rate of ${rate.toFixed(0)}% this period`,
      });
    } else if (rate > 0) {
      insights.push({
        icon: "information-circle",
        color: "#F59E0B",
        text: `Savings rate: ${rate.toFixed(0)}%. Try aiming for 20%+`,
      });
    } else {
      insights.push({
        icon: "warning",
        color: "#EF4444",
        text: `Spending exceeds income by ${formatCurrency(summary.totalExpense - summary.totalIncome)}`,
      });
    }
  }

  // Biggest change vs previous period
  const biggestIncrease = comparison.filter((c) => c.change_percent > 10).sort((a, b) => b.change_percent - a.change_percent)[0];
  if (biggestIncrease) {
    insights.push({
      icon: "arrow-up-circle",
      color: "#EF4444",
      text: `${biggestIncrease.category_name} up ${biggestIncrease.change_percent.toFixed(0)}% vs last period`,
    });
  }

  const biggestDecrease = comparison.filter((c) => c.change_percent < -10).sort((a, b) => a.change_percent - b.change_percent)[0];
  if (biggestDecrease) {
    insights.push({
      icon: "arrow-down-circle",
      color: "#22C55E",
      text: `${biggestDecrease.category_name} down ${Math.abs(biggestDecrease.change_percent).toFixed(0)}% vs last period`,
    });
  }

  // Average daily spending
  if (averageSpending.daily > 0) {
    insights.push({
      icon: "calendar",
      color: "#3B82F6",
      text: `Averaging ${formatCurrency(averageSpending.daily)}/day in expenses`,
    });
  }

  return insights;
}

interface InsightCardsProps {
  data: AnalyticsData;
}

export function InsightCards({ data }: InsightCardsProps) {
  const insights = generateInsights(data);

  if (insights.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}
      className="mb-4"
    >
      {insights.map((insight, i) => (
        <View
          key={i}
          className="bg-surface rounded-xl p-3 shadow-sm"
          style={{ width: 220 }}
        >
          <View className="flex-row items-center mb-2">
            <View
              className="w-7 h-7 rounded-full items-center justify-center mr-2"
              style={{ backgroundColor: insight.color + "15" }}
            >
              <Ionicons name={insight.icon as any} size={16} color={insight.color} />
            </View>
            <Text className="font-sans-semibold text-xs text-stone-500">Insight</Text>
          </View>
          <Text className="font-sans-medium text-sm text-stone-800" numberOfLines={3}>
            {insight.text}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}
