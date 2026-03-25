import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { TransactionWithDetails } from "@/src/types";
import { formatCurrency } from "@/src/utils/currency";
import { formatDateShort } from "@/src/utils/date";

interface TransactionItemProps {
  transaction: TransactionWithDetails;
  onPress?: () => void;
}

export function TransactionItem({
  transaction,
  onPress,
}: TransactionItemProps) {
  const isIncome = transaction.type === "income";
  const isTransfer = transaction.type === "transfer";
  const displayAmount = isIncome ? transaction.amount : -transaction.amount;

  return (
    <Pressable
      className="bg-surface flex-row items-center px-4 py-3"
      onPress={onPress}
    >
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3 bg-stone-100"
      >
        <Ionicons
          name={
            isTransfer
              ? "swap-horizontal"
              : (transaction.category_icon as keyof typeof Ionicons.glyphMap) ??
                "ellipsis-horizontal"
          }
          size={20}
          color="#78716C"
        />
      </View>
      <View className="flex-1">
        <Text className="font-sans-medium text-base text-stone-900" numberOfLines={1}>
          {transaction.description ?? transaction.category_name ?? "Transaction"}
        </Text>
        <Text className="font-sans text-xs text-stone-500">
          {transaction.category_name ?? transaction.type}
          {" · "}
          {formatDateShort(transaction.date)}
        </Text>
      </View>
      <Text
        className={`font-sans-bold text-base ${
          isIncome ? "text-success" : isTransfer ? "text-stone-900" : "text-danger"
        }`}
      >
        {isIncome ? "+" : ""}
        {formatCurrency(displayAmount)}
      </Text>
    </Pressable>
  );
}
