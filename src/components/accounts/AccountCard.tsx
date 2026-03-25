import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { Account, AccountType } from "@/src/types";
import { formatCurrency } from "@/src/utils/currency";

const TYPE_CONFIG: Record<
  AccountType,
  { icon: keyof typeof Ionicons.glyphMap; label: string }
> = {
  checking: { icon: "wallet", label: "Checking" },
  savings: { icon: "shield-checkmark", label: "Savings" },
  credit_card: { icon: "card", label: "Credit Card" },
  investment: { icon: "trending-up", label: "Investment" },
  crypto: { icon: "logo-bitcoin", label: "Crypto" },
  cash: { icon: "cash", label: "Cash" },
};

interface AccountCardProps {
  account: Account;
  onPress?: () => void;
}

export function AccountCard({ account, onPress }: AccountCardProps) {
  const config = TYPE_CONFIG[account.type];
  const isDebt = account.type === "credit_card";

  return (
    <Pressable
      className="bg-surface rounded-xl p-4 flex-row items-center shadow-sm"
      onPress={onPress}
    >
      <View
        className="w-10 h-10 rounded-full items-center justify-center mr-3"
        style={{ backgroundColor: account.color ?? "#F97316" }}
      >
        <Ionicons name={config.icon} size={20} color="#fff" />
      </View>
      <View className="flex-1">
        <Text className="font-sans-medium text-base text-stone-900">
          {account.name}
        </Text>
        <Text className="font-sans text-xs text-stone-500">
          {config.label}
        </Text>
      </View>
      <Text
        className={`font-sans-bold text-base ${isDebt ? "text-danger" : "text-stone-900"}`}
      >
        {formatCurrency(isDebt ? -Math.abs(account.balance) : account.balance, account.currency)}
      </Text>
    </Pressable>
  );
}

export { TYPE_CONFIG };
