import { FlatList, View, Text } from "react-native";
import type { RecurringTransaction } from "@/src/types";
import { RecurringItem } from "./RecurringItem";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { Card } from "@/src/components/ui/Card";
import { formatCurrency } from "@/src/utils/currency";

interface RecurringListProps {
  recurring: RecurringTransaction[];
  monthlyTotal: { income: number; expense: number };
  onItemPress?: (item: RecurringTransaction) => void;
  onAddPress?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

function MonthlyTotalHeader({
  monthlyTotal,
}: {
  monthlyTotal: { income: number; expense: number };
}) {
  const net = monthlyTotal.income - monthlyTotal.expense;

  return (
    <Card className="mx-4 mb-3">
      <Text className="font-sans-semibold text-sm text-stone-500 mb-2">
        Estimated Monthly
      </Text>
      <View className="flex-row justify-between">
        <View>
          <Text className="font-sans text-xs text-stone-400">Income</Text>
          <Text className="font-sans-bold text-base text-success">
            +{formatCurrency(monthlyTotal.income)}
          </Text>
        </View>
        <View>
          <Text className="font-sans text-xs text-stone-400">Expenses</Text>
          <Text className="font-sans-bold text-base text-danger">
            -{formatCurrency(monthlyTotal.expense)}
          </Text>
        </View>
        <View>
          <Text className="font-sans text-xs text-stone-400">Net</Text>
          <Text
            className={`font-sans-bold text-base ${
              net >= 0 ? "text-success" : "text-danger"
            }`}
          >
            {net >= 0 ? "+" : ""}
            {formatCurrency(net)}
          </Text>
        </View>
      </View>
    </Card>
  );
}

export function RecurringList({
  recurring,
  monthlyTotal,
  onItemPress,
  onAddPress,
  onRefresh,
  isRefreshing,
}: RecurringListProps) {
  if (recurring.length === 0) {
    return (
      <EmptyState
        icon="repeat-outline"
        title="No recurring transactions"
        message="Set up recurring transactions to automatically track subscriptions and regular payments"
        actionLabel="Add Recurring"
        onAction={onAddPress}
      />
    );
  }

  return (
    <FlatList
      data={recurring}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <RecurringItem
          recurring={item}
          onPress={() => onItemPress?.(item)}
        />
      )}
      ListHeaderComponent={<MonthlyTotalHeader monthlyTotal={monthlyTotal} />}
      ItemSeparatorComponent={() => (
        <View className="h-px bg-stone-100 ml-16" />
      )}
      onRefresh={onRefresh}
      refreshing={isRefreshing ?? false}
      contentContainerStyle={{ paddingBottom: 100 }}
    />
  );
}
