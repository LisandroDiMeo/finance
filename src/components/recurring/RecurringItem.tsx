import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { RecurringTransaction } from "@/src/types";
import { formatCurrency } from "@/src/utils/currency";
import { formatDateShort } from "@/src/utils/date";
import { formatFrequency, getMonthlyTotal } from "@/src/utils/recurring";

interface RecurringItemProps {
  recurring: RecurringTransaction;
  onPress?: () => void;
}

export function RecurringItem({ recurring, onPress }: RecurringItemProps) {
  const isIncome = recurring.type === "income";
  const isActive = recurring.is_active !== 0;
  const monthly = getMonthlyTotal(recurring.amount, recurring.frequency);

  return (
    <Pressable
      className="bg-surface flex-row items-center px-4 py-3"
      style={!isActive ? { opacity: 0.5 } : undefined}
      onPress={onPress}
    >
      <View className="w-10 h-10 rounded-full items-center justify-center mr-3 bg-stone-100">
        <Ionicons name="repeat" size={20} color="#78716C" />
      </View>
      <View className="flex-1">
        <View className="flex-row items-center" style={{ gap: 6 }}>
          <Text
            className="font-sans-medium text-base text-stone-900"
            numberOfLines={1}
            style={{ flexShrink: 1 }}
          >
            {recurring.description}
          </Text>
          {!isActive && (
            <View className="bg-stone-200 rounded px-1.5 py-0.5">
              <Text className="font-sans-medium text-xs text-stone-500">
                Inactive
              </Text>
            </View>
          )}
        </View>
        <Text className="font-sans text-xs text-stone-500">
          {formatFrequency(recurring.frequency)}
          {isActive && (
            <>{" · Next: "}{formatDateShort(recurring.next_date)}</>
          )}
        </Text>
      </View>
      <View className="items-end">
        <Text
          className={`font-sans-bold text-base ${
            isIncome ? "text-success" : "text-danger"
          }`}
        >
          {isIncome ? "+" : "-"}
          {formatCurrency(recurring.amount)}
        </Text>
        <Text className="font-sans text-xs text-stone-400">
          {formatCurrency(monthly)}/mo
        </Text>
      </View>
    </Pressable>
  );
}
