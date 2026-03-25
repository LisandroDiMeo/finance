import { SectionList, View, Text } from "react-native";
import type { TransactionWithDetails } from "@/src/types";
import { TransactionItem } from "./TransactionItem";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { formatDate } from "@/src/utils/date";

interface TransactionListProps {
  transactions: TransactionWithDetails[];
  onTransactionPress?: (transaction: TransactionWithDetails) => void;
  onAddPress?: () => void;
  onEndReached?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

function groupByDate(
  transactions: TransactionWithDetails[]
): { title: string; data: TransactionWithDetails[] }[] {
  const groups: Record<string, TransactionWithDetails[]> = {};

  for (const txn of transactions) {
    const dateKey = txn.date.split("T")[0]; // yyyy-MM-dd
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(txn);
  }

  return Object.entries(groups)
    .sort(([a], [b]) => b.localeCompare(a)) // newest first
    .map(([date, data]) => ({
      title: formatDate(date, "EEEE, MMM d"),
      data,
    }));
}

export function TransactionList({
  transactions,
  onTransactionPress,
  onAddPress,
  onEndReached,
  onRefresh,
  isRefreshing,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon="receipt-outline"
        title="No transactions yet"
        message="Add your first transaction to start tracking your spending"
        actionLabel="Add Transaction"
        onAction={onAddPress}
      />
    );
  }

  const sections = groupByDate(transactions);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TransactionItem
          transaction={item}
          onPress={() => onTransactionPress?.(item)}
        />
      )}
      renderSectionHeader={({ section: { title } }) => (
        <View className="px-4 py-2 bg-background">
          <Text className="font-sans-semibold text-sm text-stone-500">
            {title}
          </Text>
        </View>
      )}
      ItemSeparatorComponent={() => (
        <View className="h-px bg-stone-100 ml-16" />
      )}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.5}
      onRefresh={onRefresh}
      refreshing={isRefreshing ?? false}
      contentContainerStyle={{ paddingBottom: 100 }}
      stickySectionHeadersEnabled
    />
  );
}
