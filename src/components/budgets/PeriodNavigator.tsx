import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { formatMonthYear } from "@/src/utils/date";

interface PeriodNavigatorProps {
  currentDate: Date;
  onPrevious: () => void;
  onNext: () => void;
}

export function PeriodNavigator({
  currentDate,
  onPrevious,
  onNext,
}: PeriodNavigatorProps) {
  return (
    <View className="flex-row items-center justify-between px-4 py-3">
      <Pressable
        className="w-10 h-10 items-center justify-center rounded-full"
        onPress={onPrevious}
        accessibilityLabel="Previous period"
      >
        <Ionicons name="chevron-back" size={24} color="#78716C" />
      </Pressable>
      <Text className="font-sans-semibold text-base text-stone-900">
        {formatMonthYear(currentDate)}
      </Text>
      <Pressable
        className="w-10 h-10 items-center justify-center rounded-full"
        onPress={onNext}
        accessibilityLabel="Next period"
      >
        <Ionicons name="chevron-forward" size={24} color="#78716C" />
      </Pressable>
    </View>
  );
}
