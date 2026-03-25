import { View, Text, Pressable, Alert, ScrollView, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useBudgets } from "@/src/hooks/useBudgets";
import { BudgetProgressBar } from "@/src/components/budgets/BudgetProgressBar";
import { Card } from "@/src/components/ui/Card";
import { Button } from "@/src/components/ui/Button";
import { TransactionItem } from "@/src/components/transactions/TransactionItem";
import { formatCurrency } from "@/src/utils/currency";
import { getMonthRange } from "@/src/utils/date";
import * as budgetRepo from "@/src/db/repositories/budgetRepo";
import type { BudgetWithSpent, TransactionWithDetails } from "@/src/types";

export default function BudgetDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const { budgets, deleteBudget, currentPeriod } = useBudgets();
  const [transactions, setTransactions] = useState<TransactionWithDetails[]>(
    []
  );

  const budget = budgets.find((b) => b.id === id);

  useEffect(() => {
    if (budget) {
      const { start, end } = getMonthRange(currentPeriod);
      budgetRepo
        .getTransactionsForBudget(db, budget.category_id, start, end)
        .then(setTransactions);
    }
  }, [budget, currentPeriod, db]);

  const handleDelete = () => {
    Alert.alert("Delete Budget", "Are you sure you want to delete this budget?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteBudget(id);
          router.back();
        },
      },
    ]);
  };

  if (!budget) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="font-sans text-base text-stone-500">Loading...</Text>
      </SafeAreaView>
    );
  }

  const effectiveBudget = budget.amount + budget.rollover_amount;

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          {budget.category_name ?? "Budget"}
        </Text>
        <View className="w-6" />
      </View>

      <ScrollView className="flex-1 px-4">
        {/* Budget Summary Card */}
        <Card className="mb-4 py-5">
          <View className="items-center mb-4">
            <View
              className="w-12 h-12 rounded-full items-center justify-center mb-2"
              style={{ backgroundColor: "#F97316" }}
            >
              <Ionicons
                name={
                  (budget.category_icon as keyof typeof Ionicons.glyphMap) ??
                  "ellipsis-horizontal"
                }
                size={24}
                color="#fff"
              />
            </View>
            <Text className="font-sans-bold text-2xl text-stone-900">
              {formatCurrency(budget.spent)}
            </Text>
            <Text className="font-sans text-sm text-stone-500">
              of {formatCurrency(effectiveBudget)} budgeted
            </Text>
          </View>

          <View className="px-2">
            <BudgetProgressBar spent={budget.spent} total={effectiveBudget} />
          </View>

          {budget.rollover_amount > 0 && (
            <View className="flex-row items-center justify-center mt-3">
              <Ionicons name="arrow-redo-outline" size={14} color="#78716C" />
              <Text className="font-sans text-xs text-stone-500 ml-1">
                Includes {formatCurrency(budget.rollover_amount)} rollover from
                previous period
              </Text>
            </View>
          )}
        </Card>

        {/* Details */}
        <Card className="mb-4">
          <DetailRow label="Budget Amount" value={formatCurrency(budget.amount)} />
          <DetailRow label="Period" value={budget.period.charAt(0).toUpperCase() + budget.period.slice(1)} />
          <DetailRow label="Rollover" value={budget.rollover ? "Enabled" : "Disabled"} />
          <DetailRow label="Remaining" value={formatCurrency(budget.remaining)} />
        </Card>

        {/* Contributing Transactions */}
        <Text className="font-sans-semibold text-base text-stone-900 mb-2">
          Transactions ({transactions.length})
        </Text>
        {transactions.length === 0 ? (
          <Card className="mb-4">
            <Text className="font-sans text-sm text-stone-500 text-center py-4">
              No transactions in this period
            </Text>
          </Card>
        ) : (
          <View className="mb-4">
            {transactions.map((txn) => (
              <TransactionItem
                key={txn.id}
                transaction={txn}
                onPress={() => router.push(`/transactions/${txn.id}`)}
              />
            ))}
          </View>
        )}

        <Button
          title="Delete Budget"
          variant="danger"
          onPress={handleDelete}
        />

        <View className="h-8" />
      </ScrollView>
    </SafeAreaView>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between py-2 border-b border-stone-100">
      <Text className="font-sans text-sm text-stone-500">{label}</Text>
      <Text className="font-sans-medium text-sm text-stone-900">{value}</Text>
    </View>
  );
}
