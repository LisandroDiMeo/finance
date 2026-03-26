import { View, Text, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CircularProgress } from "./GoalCard";
import { Card } from "@/src/components/ui/Card";
import { Button } from "@/src/components/ui/Button";
import { ProgressBar } from "@/src/components/ui/ProgressBar";
import { formatCurrency } from "@/src/utils/currency";
import { formatDate } from "@/src/utils/date";
import type { Goal } from "@/src/types";

interface GoalDetailProps {
  goal: Goal;
  onContribute: () => void;
  onWithdraw: () => void;
  onDelete: () => void;
  linkedAccountName?: string;
}

export function GoalDetail({ goal, onContribute, onWithdraw, onDelete, linkedAccountName }: GoalDetailProps) {
  const progress =
    goal.target_amount > 0 ? goal.current_amount / goal.target_amount : 0;
  const isCompleted = goal.current_amount >= goal.target_amount;
  const remaining = Math.max(goal.target_amount - goal.current_amount, 0);

  return (
    <ScrollView className="flex-1 px-4">
      {/* Completion banner */}
      {isCompleted && (
        <View className="bg-success/10 rounded-xl p-4 mb-4 flex-row items-center">
          <Ionicons name="trophy" size={24} color="#22C55E" />
          <View className="ml-3">
            <Text className="font-sans-bold text-base text-success">
              Goal Achieved!
            </Text>
            <Text className="font-sans text-sm text-stone-600">
              Congratulations on reaching your target
            </Text>
          </View>
        </View>
      )}

      {/* Hero progress ring */}
      <View className="items-center py-6">
        <CircularProgress
          progress={progress}
          size={120}
          strokeWidth={8}
          color={goal.color ?? "#F97316"}
          completed={isCompleted}
        />
      </View>

      {/* Amount card */}
      <Card className="mb-4">
        <View className="items-center mb-3">
          <Text className="font-sans-bold text-2xl text-stone-900">
            {formatCurrency(goal.current_amount)}
          </Text>
          <Text className="font-sans text-sm text-stone-500 mt-0.5">
            of {formatCurrency(goal.target_amount)}
          </Text>
        </View>

        <ProgressBar
          progress={progress}
          color={isCompleted ? "#22C55E" : goal.color ?? "#F97316"}
          height={10}
        />

        {!isCompleted && (
          <Text className="font-sans text-xs text-stone-500 mt-2 text-center">
            {formatCurrency(remaining)} remaining
          </Text>
        )}
      </Card>

      {/* Action buttons */}
      <View className="flex-row gap-3 mb-4">
        <View className="flex-1">
          <Button title="Add Funds" onPress={onContribute} />
        </View>
        <View className="flex-1">
          <Button title="Withdraw" variant="outline" onPress={onWithdraw} />
        </View>
      </View>

      {/* Details card */}
      <Card className="mb-4">
        <Text className="font-sans-semibold text-base text-stone-900 mb-3">
          Details
        </Text>

        {goal.target_date && (
          <View className="flex-row justify-between py-2 border-b border-stone-100">
            <Text className="font-sans text-sm text-stone-500">
              Target Date
            </Text>
            <Text className="font-sans-medium text-sm text-stone-900">
              {formatDate(goal.target_date)}
            </Text>
          </View>
        )}

        {linkedAccountName && (
          <View className="flex-row justify-between py-2 border-b border-stone-100">
            <Text className="font-sans text-sm text-stone-500">
              Funded From
            </Text>
            <View className="flex-row items-center">
              <Ionicons name="wallet-outline" size={14} color="#F97316" style={{ marginRight: 4 }} />
              <Text className="font-sans-medium text-sm text-stone-900">
                {linkedAccountName}
              </Text>
            </View>
          </View>
        )}

        <View className="flex-row justify-between py-2 border-b border-stone-100">
          <Text className="font-sans text-sm text-stone-500">Progress</Text>
          <Text className="font-sans-medium text-sm text-stone-900">
            {Math.round(progress * 100)}%
          </Text>
        </View>

        <View className="flex-row justify-between py-2">
          <Text className="font-sans text-sm text-stone-500">Created</Text>
          <Text className="font-sans-medium text-sm text-stone-900">
            {formatDate(goal.created_at)}
          </Text>
        </View>
      </Card>

      <Button title="Delete Goal" variant="danger" onPress={onDelete} />

      <View className="h-8" />
    </ScrollView>
  );
}
