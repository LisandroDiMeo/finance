import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAccounts } from "@/src/hooks/useAccounts";
import { AccountList } from "@/src/components/accounts/AccountList";
import { AmountText } from "@/src/components/ui/AmountText";

export default function AccountsScreen() {
  const router = useRouter();
  const { accounts, netWorth } = useAccounts();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          Accounts
        </Text>
        <Pressable onPress={() => router.push("/accounts/new")} hitSlop={8}>
          <Ionicons name="add" size={28} color="#F97316" />
        </Pressable>
      </View>

      <View className="px-4 py-3 items-center">
        <Text className="font-sans text-sm text-stone-500">Net Worth</Text>
        <AmountText amount={netWorth} size="xl" colorize={false} />
      </View>

      <AccountList
        accounts={accounts}
        onAccountPress={(account) => router.push(`/accounts/${account.id}`)}
        onAddPress={() => router.push("/accounts/new")}
      />
    </SafeAreaView>
  );
}
