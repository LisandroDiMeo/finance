import { View, Text, Pressable, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useTransactions } from "@/src/hooks/useTransactions";
import { useAccountStore } from "@/src/stores/accountStore";
import { Card } from "@/src/components/ui/Card";
import { Button } from "@/src/components/ui/Button";
import { Badge } from "@/src/components/ui/Badge";
import { AmountText } from "@/src/components/ui/AmountText";
import { formatDate } from "@/src/utils/date";
import * as transactionRepo from "@/src/db/repositories/transactionRepo";
import type { TransactionWithDetails } from "@/src/types";

export default function TransactionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const { deleteTransaction } = useTransactions();
  const [transaction, setTransaction] =
    useState<TransactionWithDetails | null>(null);

  useEffect(() => {
    if (id) {
      transactionRepo.getTransactionById(db, id).then(setTransaction);
    }
  }, [id, db]);

  const handleDelete = () => {
    Alert.alert(
      "Delete Transaction",
      "Are you sure? This will reverse the balance change.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteTransaction(id);
            useAccountStore.getState().loadAccounts(db);
            router.back();
          },
        },
      ]
    );
  };

  if (!transaction) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="font-sans text-base text-stone-500">Loading...</Text>
      </SafeAreaView>
    );
  }

  const isIncome = transaction.type === "income";

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          Transaction
        </Text>
        <View className="w-6" />
      </View>

      <ScrollView className="flex-1 px-4">
        <Card className="items-center py-6 mb-4">
          <AmountText
            amount={isIncome ? transaction.amount : -transaction.amount}
            size="xl"
          />
          <Text className="font-sans text-sm text-stone-500 mt-1">
            {transaction.description ?? "No description"}
          </Text>
          <Badge
            label={transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)}
            color={isIncome ? "#22C55E" : "#EF4444"}
          />
        </Card>

        <Card className="mb-4">
          <DetailRow label="Date" value={formatDate(transaction.date)} />
          <DetailRow label="Account" value={transaction.account_name ?? "—"} />
          <DetailRow
            label="Category"
            value={transaction.category_name ?? "Uncategorized"}
          />
          {transaction.notes && (
            <DetailRow label="Notes" value={transaction.notes} />
          )}
        </Card>

        {transaction.tags && transaction.tags.length > 0 && (
          <Card className="mb-4">
            <Text className="font-sans-semibold text-sm text-stone-900 mb-2">
              Tags
            </Text>
            <View className="flex-row flex-wrap gap-1.5">
              {transaction.tags.map((tag) => (
                <Badge key={tag} label={tag} variant="outline" />
              ))}
            </View>
          </Card>
        )}

        {transaction.splits && transaction.splits.length > 0 && (
          <Card className="mb-4">
            <Text className="font-sans-semibold text-sm text-stone-900 mb-2">
              Splits
            </Text>
            {transaction.splits.map((split) => (
              <View
                key={split.id}
                className="flex-row justify-between py-1.5"
              >
                <Text className="font-sans text-sm text-stone-700">
                  {split.description ?? "Split"}
                </Text>
                <AmountText amount={split.amount} size="sm" colorize={false} />
              </View>
            ))}
          </Card>
        )}

        <Button
          title="Delete Transaction"
          variant="danger"
          onPress={handleDelete}
        />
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
