import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { AnalyticsPeriod } from "@/src/hooks/useAnalytics";

const PERIODS: { key: AnalyticsPeriod; label: string }[] = [
  { key: "week", label: "W" },
  { key: "month", label: "M" },
  { key: "quarter", label: "Q" },
  { key: "year", label: "Y" },
];

interface PeriodSelectorProps {
  period: AnalyticsPeriod;
  periodLabel: string;
  onChangePeriod: (period: AnalyticsPeriod) => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function PeriodSelector({
  period,
  periodLabel,
  onChangePeriod,
  onPrevious,
  onNext,
}: PeriodSelectorProps) {
  return (
    <View>
      {/* Period type toggle */}
      <View className="flex-row bg-stone-100 rounded-lg p-1 mx-4 mb-3">
        {PERIODS.map((p) => (
          <Pressable
            key={p.key}
            className="flex-1 py-2 rounded-md items-center"
            style={
              period === p.key
                ? { backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 }
                : undefined
            }
            onPress={() => onChangePeriod(p.key)}
          >
            <Text
              className="font-sans-semibold text-sm"
              style={{ color: period === p.key ? "#F97316" : "#78716c" }}
            >
              {p.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Navigation arrows + label */}
      <View className="flex-row items-center justify-between px-4 mb-4">
        <Pressable
          className="w-10 h-10 items-center justify-center rounded-full"
          onPress={onPrevious}
        >
          <Ionicons name="chevron-back" size={24} color="#78716C" />
        </Pressable>
        <Text className="font-sans-semibold text-base text-stone-900">
          {periodLabel}
        </Text>
        <Pressable
          className="w-10 h-10 items-center justify-center rounded-full"
          onPress={onNext}
        >
          <Ionicons name="chevron-forward" size={24} color="#78716C" />
        </Pressable>
      </View>
    </View>
  );
}
