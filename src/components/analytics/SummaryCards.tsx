import { View, Text } from "react-native";
import { Card } from "@/src/components/ui/Card";
import { formatCurrency } from "@/src/utils/currency";
import type { AnalyticsSummary } from "@/src/db/repositories/analyticsRepo";

interface SummaryCardsProps {
  summary: AnalyticsSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const net = summary.totalIncome - summary.totalExpense;

  return (
    <View className="flex-row px-4 mb-4" style={{ gap: 10 }}>
      <Card className="flex-1 py-3 px-3">
        <Text className="font-sans text-xs text-stone-500 mb-0.5">Income</Text>
        <Text className="font-sans-bold text-base text-success">
          {formatCurrency(summary.totalIncome)}
        </Text>
      </Card>
      <Card className="flex-1 py-3 px-3">
        <Text className="font-sans text-xs text-stone-500 mb-0.5">Expenses</Text>
        <Text className="font-sans-bold text-base text-danger">
          {formatCurrency(summary.totalExpense)}
        </Text>
      </Card>
      <Card className="flex-1 py-3 px-3">
        <Text className="font-sans text-xs text-stone-500 mb-0.5">Net</Text>
        <Text
          className="font-sans-bold text-base"
          style={{ color: net >= 0 ? "#22C55E" : "#EF4444" }}
        >
          {formatCurrency(net)}
        </Text>
      </Card>
    </View>
  );
}
