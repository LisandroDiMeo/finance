import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useBudgets } from "@/src/hooks/useBudgets";
import { BudgetList } from "@/src/components/budgets/BudgetList";
import { PeriodNavigator } from "@/src/components/budgets/PeriodNavigator";

export default function BudgetsScreen() {
  const router = useRouter();
  const {
    budgets,
    isLoading,
    currentPeriod,
    totalBudgeted,
    totalSpent,
    navigatePeriod,
  } = useBudgets();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <Text className="font-sans-bold text-xl text-stone-900">Budgets</Text>
        <Pressable
          onPress={() => router.push("/budgets/new")}
          hitSlop={8}
        >
          <Ionicons name="add-circle" size={24} color="#F97316" />
        </Pressable>
      </View>

      {/* Period Navigation */}
      <PeriodNavigator
        currentDate={currentPeriod}
        onPrevious={() => navigatePeriod("prev")}
        onNext={() => navigatePeriod("next")}
      />

      {/* Budget List */}
      <View className="flex-1">
        <BudgetList
          budgets={budgets}
          totalBudgeted={totalBudgeted}
          totalSpent={totalSpent}
          onBudgetPress={(id) => router.push(`/budgets/${id}`)}
          onCreatePress={() => router.push("/budgets/new")}
        />
      </View>
    </SafeAreaView>
  );
}
