import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useTransactions } from "@/src/hooks/useTransactions";
import { useAccountStore } from "@/src/stores/accountStore";
import { useBudgetStore } from "@/src/stores/budgetStore";
import { TransactionForm } from "@/src/components/transactions/TransactionForm";
import * as categoryRepo from "@/src/db/repositories/categoryRepo";
import type { Category, TransactionType } from "@/src/types";
import type { TransactionFormData } from "@/src/utils/validation";

export default function NewTransactionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const db = useSQLiteContext();
  const { createTransaction } = useTransactions();
  const accounts = useAccountStore((s) => s.accounts);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    categoryRepo.getAllCategories(db).then(setCategories);
  }, [db]);

  const handleSubmit = async (
    data: TransactionFormData & { tags?: string[] }
  ) => {
    setIsLoading(true);
    try {
      await createTransaction({
        ...data,
        amount: data.amount,
        tags: data.tags,
      });
      // Reload accounts and budgets to get updated balances
      useAccountStore.getState().loadAccounts(db);
      useBudgetStore.getState().loadBudgets(db);
      router.back();
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          New Transaction
        </Text>
        <View className="w-6" />
      </View>

      <TransactionForm
        accounts={accounts}
        categories={categories}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        defaultType={(params.type as TransactionType) ?? "expense"}
      />
    </SafeAreaView>
  );
}
