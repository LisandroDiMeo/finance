import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import { useSQLiteContext } from "expo-sqlite";
import { useRecurring } from "@/src/hooks/useRecurring";
import { useAccountStore } from "@/src/stores/accountStore";
import { RecurringForm } from "@/src/components/recurring/RecurringForm";
import * as categoryRepo from "@/src/db/repositories/categoryRepo";
import type { Category } from "@/src/types";
import type { RecurringFormData } from "@/src/utils/validation";

export default function NewRecurringScreen() {
  const router = useRouter();
  const db = useSQLiteContext();
  const { createRecurring } = useRecurring();
  const accounts = useAccountStore((s) => s.accounts);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    categoryRepo.getAllCategories(db).then(setCategories);
  }, [db]);

  const handleSubmit = async (data: RecurringFormData) => {
    setIsLoading(true);
    try {
      await createRecurring({
        account_id: data.account_id,
        category_id: data.category_id,
        amount: data.amount,
        type: data.type,
        description: data.description,
        frequency: data.frequency,
        next_date: data.next_date,
        end_date: data.end_date,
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
          New Recurring
        </Text>
        <View className="w-6" />
      </View>

      <RecurringForm
        accounts={accounts}
        categories={categories}
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />
    </SafeAreaView>
  );
}
