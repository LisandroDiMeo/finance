import { View, Text } from "react-native";
import { ProgressBar } from "@/src/components/ui/ProgressBar";
import { formatCurrency } from "@/src/utils/currency";

interface BudgetProgressBarProps {
  spent: number;
  total: number;
  currency?: string;
}

export function BudgetProgressBar({
  spent,
  total,
  currency,
}: BudgetProgressBarProps) {
  const progress = total > 0 ? spent / total : 0;

  return (
    <View>
      <ProgressBar progress={progress} />
      <View className="flex-row justify-between mt-1">
        <Text className="font-sans text-xs text-stone-500">
          {formatCurrency(spent, currency)} of {formatCurrency(total, currency)}
        </Text>
        <Text className="font-sans text-xs text-stone-500">
          {Math.round(progress * 100)}%
        </Text>
      </View>
    </View>
  );
}
