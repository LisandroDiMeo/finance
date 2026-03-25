import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useGoals } from "@/src/hooks/useGoals";
import { useAccounts } from "@/src/hooks/useAccounts";
import { GoalForm } from "@/src/components/goals/GoalForm";
import type { GoalFormData } from "@/src/utils/validation";

export default function NewGoalScreen() {
  const router = useRouter();
  const { createGoal } = useGoals();
  const { accounts } = useAccounts();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: GoalFormData) => {
    setIsLoading(true);
    try {
      await createGoal(data);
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
          New Goal
        </Text>
        <View className="w-6" />
      </View>

      <GoalForm
        onSubmit={handleSubmit}
        isLoading={isLoading}
        accounts={accounts}
      />
    </SafeAreaView>
  );
}
