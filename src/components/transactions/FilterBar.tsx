import { ScrollView, Pressable, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { TransactionFilters, TransactionType } from "@/src/types";

interface FilterBarProps {
  filters: TransactionFilters;
  onFilterChange: (filters: Partial<TransactionFilters>) => void;
  onClearAll: () => void;
}

const TYPE_LABELS: Record<TransactionType, string> = {
  income: "Income",
  expense: "Expense",
  transfer: "Transfer",
};

export function FilterBar({
  filters,
  onFilterChange,
  onClearAll,
}: FilterBarProps) {
  const hasActiveFilters = Object.values(filters).some(
    (v) => v !== undefined && v !== ""
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="px-4 py-2"
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ gap: 8, alignItems: "center" }}
    >
      {(["income", "expense", "transfer"] as TransactionType[]).map((type) => (
        <Pressable
          key={type}
          className={`rounded-full px-3 py-1.5 ${
            filters.type === type ? "bg-primary" : "bg-stone-100"
          }`}
          onPress={() =>
            onFilterChange({
              type: filters.type === type ? undefined : type,
            })
          }
        >
          <Text
            className={`font-sans-medium text-xs ${
              filters.type === type ? "text-white" : "text-stone-600"
            }`}
          >
            {TYPE_LABELS[type]}
          </Text>
        </Pressable>
      ))}

      {hasActiveFilters && (
        <Pressable
          className="rounded-full px-3 py-1.5 bg-stone-200 flex-row items-center"
          onPress={onClearAll}
        >
          <Ionicons name="close-circle" size={12} color="#78716C" />
          <Text className="font-sans-medium text-xs text-stone-500 ml-1">
            Clear
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
