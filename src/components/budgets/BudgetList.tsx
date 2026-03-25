import { View, Text, FlatList } from "react-native";
import type { BudgetWithSpent } from "@/src/types";
import { BudgetCard } from "./BudgetCard";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { formatCurrency } from "@/src/utils/currency";

interface BudgetListProps {
  budgets: BudgetWithSpent[];
  totalBudgeted: number;
  totalSpent: number;
  onBudgetPress: (id: string) => void;
  onCreatePress?: () => void;
}

export function BudgetList({
  budgets,
  totalBudgeted,
  totalSpent,
  onBudgetPress,
  onCreatePress,
}: BudgetListProps) {
  if (budgets.length === 0) {
    return (
      <EmptyState
        icon="wallet-outline"
        title="No budgets yet"
        message="Create a budget to start tracking your spending"
        actionLabel="Create Budget"
        onAction={onCreatePress}
      />
    );
  }

  const totalRemaining = totalBudgeted - totalSpent;
  const isOver = totalSpent > totalBudgeted;

  return (
    <FlatList
      data={budgets}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
      ListHeaderComponent={
        <View className="bg-surface rounded-xl p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between mb-1">
            <Text className="font-sans text-sm text-stone-500">
              Total Budgeted
            </Text>
            <Text className="font-sans-semibold text-sm text-stone-900">
              {formatCurrency(totalBudgeted)}
            </Text>
          </View>
          <View className="flex-row justify-between mb-1">
            <Text className="font-sans text-sm text-stone-500">
              Total Spent
            </Text>
            <Text className="font-sans-semibold text-sm text-stone-900">
              {formatCurrency(totalSpent)}
            </Text>
          </View>
          <View className="border-t border-stone-200 pt-1 mt-1 flex-row justify-between">
            <Text className="font-sans-medium text-sm text-stone-700">
              Remaining
            </Text>
            <Text
              className={`font-sans-bold text-sm ${
                isOver ? "text-danger" : "text-success"
              }`}
            >
              {formatCurrency(Math.abs(totalRemaining))}
              {isOver ? " over" : ""}
            </Text>
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <BudgetCard budget={item} onPress={() => onBudgetPress(item.id)} />
      )}
    />
  );
}
