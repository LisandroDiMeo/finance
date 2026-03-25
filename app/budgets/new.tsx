import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useBudgets } from "@/src/hooks/useBudgets";
import { BudgetForm } from "@/src/components/budgets/BudgetForm";
import * as categoryRepo from "@/src/db/repositories/categoryRepo";
import type { Category } from "@/src/types";
import type { BudgetFormData } from "@/src/utils/validation";

export default function NewBudgetScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { createBudget } = useBudgets();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    categoryRepo.getCategoriesByType(db, "expense").then(setCategories);
  }, [db]);

  const handleSubmit = async (data: BudgetFormData) => {
    setIsLoading(true);
    try {
      await createBudget({
        category_id: data.category_id,
        amount: data.amount,
        period: data.period,
        rollover: data.rollover,
        start_date: data.start_date,
      });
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
          New Budget
        </Text>
        <View className="w-6" />
      </View>

      <BudgetForm
        categories={categories}
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </SafeAreaView>
  );
}
