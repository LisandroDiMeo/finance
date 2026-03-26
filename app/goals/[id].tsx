import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useGoals } from "@/src/hooks/useGoals";
import { useAccountStore } from "@/src/stores/accountStore";
import { GoalForm } from "@/src/components/goals/GoalForm";
import { GoalDetail } from "@/src/components/goals/GoalDetail";
import { ContributionModal } from "@/src/components/goals/ContributionModal";
import type { GoalFormData } from "@/src/utils/validation";

export default function GoalDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { goals, updateGoal, deleteGoal, contributeFunds, withdrawFunds } =
    useGoals();
  const accounts = useAccountStore((s) => s.accounts);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showContribution, setShowContribution] = useState(false);
  const [contributionMode, setContributionMode] = useState<"add" | "withdraw">("add");

  const goal = goals.find((g) => g.id === id);
  const linkedAccount = goal?.account_id
    ? accounts.find((a) => a.id === goal.account_id)
    : undefined;

  if (!goal) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="font-sans text-base text-stone-500">
          Goal not found
        </Text>
      </SafeAreaView>
    );
  }

  const handleUpdate = async (data: GoalFormData) => {
    setIsLoading(true);
    try {
      await updateGoal(goal.id, data);
      setIsEditing(false);
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Goal",
      `Are you sure you want to delete "${goal.name}"? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteGoal(goal.id);
            router.back();
          },
        },
      ]
    );
  };

  if (isEditing) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-row items-center justify-between px-4 py-3">
          <Pressable onPress={() => setIsEditing(false)} hitSlop={8}>
            <Ionicons name="close" size={24} color="#1C1917" />
          </Pressable>
          <Text className="font-sans-semibold text-lg text-stone-900">
            Edit Goal
          </Text>
          <View className="w-6" />
        </View>
        <GoalForm
          goal={goal}
          onSubmit={handleUpdate}
          isLoading={isLoading}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          {goal.name}
        </Text>
        <Pressable onPress={() => setIsEditing(true)} hitSlop={8}>
          <Ionicons name="pencil" size={22} color="#F97316" />
        </Pressable>
      </View>

      <GoalDetail
        goal={goal}
        onContribute={() => {
          setContributionMode("add");
          setShowContribution(true);
        }}
        onWithdraw={() => {
          setContributionMode("withdraw");
          setShowContribution(true);
        }}
        onDelete={handleDelete}
        linkedAccountName={linkedAccount?.name}
      />

      {showContribution && (
        <ContributionModal
          visible
          onClose={() => setShowContribution(false)}
          goal={goal}
          initialMode={contributionMode}
          onContribute={async (amount) => {
            await contributeFunds(goal.id, amount);
          }}
          onWithdraw={async (amount) => {
            await withdrawFunds(goal.id, amount);
          }}
          linkedAccountName={linkedAccount?.name}
          linkedAccountBalance={linkedAccount?.balance}
        />
      )}
    </SafeAreaView>
  );
}
