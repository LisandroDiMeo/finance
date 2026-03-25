import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { BudgetWithSpent } from "@/src/types";
import { BudgetProgressBar } from "./BudgetProgressBar";
import { formatCurrency } from "@/src/utils/currency";

interface BudgetCardProps {
  budget: BudgetWithSpent;
  onPress?: () => void;
}

export function BudgetCard({ budget, onPress }: BudgetCardProps) {
  const effectiveBudget = budget.amount + budget.rollover_amount;
  const isOverBudget = budget.spent > effectiveBudget;

  return (
    <Pressable
      className="bg-surface rounded-xl p-4 shadow-sm mb-3"
      onPress={onPress}
    >
      {/* Header: category icon + name + remaining */}
      <View className="flex-row items-center mb-3">
        <View
          className="w-8 h-8 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: "#F97316" }}
        >
          <Ionicons
            name={
              (budget.category_icon as keyof typeof Ionicons.glyphMap) ??
              "ellipsis-horizontal"
            }
            size={16}
            color="#fff"
          />
        </View>
        <Text className="font-sans-medium text-base text-stone-900 flex-1">
          {budget.category_name ?? "Uncategorized"}
        </Text>
        <Text
          className={`font-sans-semibold text-sm ${
            isOverBudget ? "text-danger" : "text-stone-700"
          }`}
        >
          {formatCurrency(Math.abs(budget.remaining))}
          {isOverBudget ? " over" : " left"}
        </Text>
      </View>

      {/* Progress bar */}
      <BudgetProgressBar spent={budget.spent} total={effectiveBudget} />

      {/* Rollover badge */}
      {budget.rollover_amount > 0 && (
        <View className="flex-row items-center mt-2">
          <Ionicons name="arrow-redo-outline" size={12} color="#78716C" />
          <Text className="font-sans text-xs text-stone-500 ml-1">
            +{formatCurrency(budget.rollover_amount)} rollover
          </Text>
        </View>
      )}
    </Pressable>
  );
}
