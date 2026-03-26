import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Circle } from "react-native-svg";
import { Badge } from "@/src/components/ui/Badge";
import { formatCompactCurrency } from "@/src/utils/currency";
import { formatDateShort } from "@/src/utils/date";
import type { Goal } from "@/src/types";

interface CircularProgressProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  completed?: boolean;
}

export function CircularProgress({
  progress,
  size = 80,
  strokeWidth = 6,
  color = "#F97316",
  completed = false,
}: CircularProgressProps) {
  const clamped = Number.isFinite(progress)
    ? Math.min(Math.max(progress, 0), 1)
    : 0;
  const ringColor = completed ? "#22C55E" : color;
  const percentage = Math.round(clamped * 100);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clamped);

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        {/* Background track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E7E5E4"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress arc */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation={-90}
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {completed ? (
        <Ionicons name="checkmark" size={size * 0.35} color="#22C55E" />
      ) : (
        <Text
          className="font-sans-bold text-stone-900"
          style={{ fontSize: size * 0.2 }}
        >
          {percentage}%
        </Text>
      )}
    </View>
  );
}

interface GoalCardProps {
  goal: Goal;
  onPress?: () => void;
}

export function GoalCard({ goal, onPress }: GoalCardProps) {
  const progress = goal.target_amount > 0
    ? goal.current_amount / goal.target_amount
    : 0;
  const isCompleted = goal.current_amount >= goal.target_amount;

  return (
    <Pressable
      className="bg-surface rounded-xl p-3 shadow-sm flex-1"
      onPress={onPress}
    >
      <View className="items-center">
        {goal.icon && (
          <View
            className="absolute top-0 left-0 w-7 h-7 rounded-full items-center justify-center z-10"
            style={{ backgroundColor: goal.color ?? "#F97316" }}
          >
            <Ionicons
              name={goal.icon as keyof typeof Ionicons.glyphMap}
              size={14}
              color="#fff"
            />
          </View>
        )}

        <CircularProgress
          progress={progress}
          size={80}
          color={goal.color ?? "#F97316"}
          completed={isCompleted}
        />

        <Text
          className="font-sans-semibold text-sm text-stone-900 mt-2"
          numberOfLines={1}
        >
          {goal.name}
        </Text>

        {isCompleted ? (
          <Badge label="Completed!" color="#22C55E" />
        ) : (
          <Text className="font-sans text-xs text-stone-500 mt-0.5">
            {formatCompactCurrency(goal.current_amount)} of{" "}
            {formatCompactCurrency(goal.target_amount)}
          </Text>
        )}

        {goal.target_date && !isCompleted && (
          <Text className="font-sans text-xs text-stone-400 mt-0.5">
            by {formatDateShort(goal.target_date)}
          </Text>
        )}
      </View>
    </Pressable>
  );
}
