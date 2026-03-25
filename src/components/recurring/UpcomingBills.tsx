import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { RecurringTransaction } from "@/src/types";
import { Card } from "@/src/components/ui/Card";
import { formatCurrency } from "@/src/utils/currency";
import { differenceInDays, parseISO } from "date-fns";

interface UpcomingBillsProps {
  upcoming: RecurringTransaction[];
  onItemPress?: (item: RecurringTransaction) => void;
  maxItems?: number;
}

function getDaysUntil(dateStr: string): number {
  return differenceInDays(parseISO(dateStr), new Date());
}

function formatDaysUntil(days: number): string {
  if (days <= 0) return "Due today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

export function UpcomingBills({
  upcoming,
  onItemPress,
  maxItems = 5,
}: UpcomingBillsProps) {
  const items = upcoming.slice(0, maxItems);

  if (items.length === 0) {
    return null;
  }

  return (
    <Card>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="font-sans-semibold text-base text-stone-900">
          Upcoming Bills
        </Text>
        <Ionicons name="calendar-outline" size={18} color="#78716C" />
      </View>
      {items.map((item, index) => {
        const daysUntil = getDaysUntil(item.next_date);
        return (
          <Pressable
            key={item.id}
            className={`flex-row items-center py-2 ${
              index < items.length - 1 ? "border-b border-stone-100" : ""
            }`}
            onPress={() => onItemPress?.(item)}
          >
            <View className="w-8 h-8 rounded-full items-center justify-center mr-3 bg-stone-100">
              <Ionicons name="repeat" size={16} color="#78716C" />
            </View>
            <View className="flex-1">
              <Text
                className="font-sans-medium text-sm text-stone-900"
                numberOfLines={1}
              >
                {item.description}
              </Text>
              <Text className="font-sans text-xs text-stone-400">
                {formatDaysUntil(daysUntil)}
              </Text>
            </View>
            <Text className="font-sans-bold text-sm text-danger">
              -{formatCurrency(item.amount)}
            </Text>
          </Pressable>
        );
      })}
    </Card>
  );
}
