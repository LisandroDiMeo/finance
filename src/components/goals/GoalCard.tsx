import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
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
  const halfSize = size / 2;
  const innerSize = size - strokeWidth * 2;
  const ringColor = completed ? "#22C55E" : color;
  const percentage = Math.round(clamped * 100);

  // Rotation for the right and left halves
  const rightRotation = clamped <= 0.5 ? clamped * 360 : 180;
  const leftRotation = clamped > 0.5 ? (clamped - 0.5) * 360 : 0;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: halfSize,
        borderWidth: strokeWidth,
        borderColor: "#E7E5E4",
      }}
    >
      {/* Right half clip */}
      <View
        style={{
          position: "absolute",
          top: -strokeWidth,
          right: -strokeWidth,
          width: halfSize,
          height: size,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: size,
            height: size,
            borderRadius: halfSize,
            borderWidth: strokeWidth,
            borderColor: ringColor,
            borderLeftColor: "transparent",
            borderBottomColor: "transparent",
            transform: [{ rotate: `${rightRotation}deg` }],
          }}
        />
      </View>

      {/* Left half clip (only visible > 50%) */}
      {clamped > 0.5 && (
        <View
          style={{
            position: "absolute",
            top: -strokeWidth,
            left: -strokeWidth,
            width: halfSize,
            height: size,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: size,
              height: size,
              borderRadius: halfSize,
              borderWidth: strokeWidth,
              borderColor: ringColor,
              borderRightColor: "transparent",
              borderTopColor: "transparent",
              transform: [{ rotate: `${leftRotation}deg` }],
              left: -halfSize,
            }}
          />
        </View>
      )}

      {/* Center content */}
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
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
