import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useGoals } from "@/src/hooks/useGoals";
import { GoalList } from "@/src/components/goals/GoalList";
import { AmountText } from "@/src/components/ui/AmountText";

export default function GoalsScreen() {
  const router = useRouter();
  const { goals, totalSaved, activeGoals } = useGoals();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          Savings Goals
        </Text>
        <Pressable onPress={() => router.push("/goals/new")} hitSlop={8}>
          <Ionicons name="add" size={28} color="#F97316" />
        </Pressable>
      </View>

      <View className="px-4 py-3 items-center">
        <Text className="font-sans text-sm text-stone-500">Total Saved</Text>
        <AmountText amount={totalSaved} size="xl" colorize={false} />
        <Text className="font-sans text-xs text-stone-400 mt-0.5">
          {activeGoals.length} active {activeGoals.length === 1 ? "goal" : "goals"}
        </Text>
      </View>

      <GoalList
        goals={goals}
        onGoalPress={(goal) => router.push(`/goals/${goal.id}`)}
        onAddPress={() => router.push("/goals/new")}
      />
    </SafeAreaView>
  );
}
