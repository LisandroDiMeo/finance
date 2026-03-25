import { View, Text, Pressable, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAccounts } from "@/src/hooks/useAccounts";
import { AmountText } from "@/src/components/ui/AmountText";
import { Card } from "@/src/components/ui/Card";
import { AccountCard } from "@/src/components/accounts/AccountCard";
import { Button } from "@/src/components/ui/Button";

export default function HomeScreen() {
  const router = useRouter();
  const { accounts, netWorth } = useAccounts();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, gap: 16 }}>
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <Text className="font-sans-bold text-2xl text-stone-900">
            Dashboard
          </Text>
          <Pressable onPress={() => router.push("/accounts")} hitSlop={8}>
            <Ionicons name="settings-outline" size={22} color="#78716C" />
          </Pressable>
        </View>

        {/* Net Worth */}
        <Card className="items-center py-5">
          <Text className="font-sans text-sm text-stone-500 mb-1">
            Net Worth
          </Text>
          <AmountText amount={netWorth} size="xl" colorize={false} />
        </Card>

        {/* Quick Actions */}
        <View className="flex-row" style={{ gap: 10 }}>
          <Pressable
            className="flex-1 bg-primary rounded-xl py-3 items-center flex-row justify-center"
            style={{ gap: 6 }}
            onPress={() => router.push("/transactions/new?type=expense")}
          >
            <Ionicons name="arrow-up-outline" size={16} color="#fff" />
            <Text className="font-sans-semibold text-sm text-white">Expense</Text>
          </Pressable>
          <Pressable
            className="flex-1 bg-success rounded-xl py-3 items-center flex-row justify-center"
            style={{ gap: 6 }}
            onPress={() => router.push("/transactions/new?type=income")}
          >
            <Ionicons name="arrow-down-outline" size={16} color="#fff" />
            <Text className="font-sans-semibold text-sm text-white">Income</Text>
          </Pressable>
          <Pressable
            className="flex-1 bg-stone-700 rounded-xl py-3 items-center flex-row justify-center"
            style={{ gap: 6 }}
            onPress={() => router.push("/transactions/new?type=transfer")}
          >
            <Ionicons name="swap-horizontal-outline" size={16} color="#fff" />
            <Text className="font-sans-semibold text-sm text-white">Transfer</Text>
          </Pressable>
        </View>

        {/* Manage Section */}
        <View className="flex-row" style={{ gap: 10 }}>
          <Pressable
            className="flex-1 bg-white rounded-xl py-4 items-center border border-stone-200"
            style={{ gap: 6 }}
            onPress={() => router.push("/recurring")}
          >
            <Ionicons name="repeat-outline" size={22} color="#F97316" />
            <Text className="font-sans-medium text-sm text-stone-900">Recurring</Text>
          </Pressable>
          <Pressable
            className="flex-1 bg-white rounded-xl py-4 items-center border border-stone-200"
            style={{ gap: 6 }}
            onPress={() => router.push("/goals")}
          >
            <Ionicons name="flag-outline" size={22} color="#F97316" />
            <Text className="font-sans-medium text-sm text-stone-900">Goals</Text>
          </Pressable>
        </View>

        {/* Accounts Section */}
        <View>
          <View className="flex-row items-center justify-between mb-2">
            <Text className="font-sans-semibold text-lg text-stone-900">
              Accounts
            </Text>
            <Pressable
              onPress={() => router.push("/accounts")}
              hitSlop={8}
            >
              <Text className="font-sans-medium text-sm text-primary">
                See All
              </Text>
            </Pressable>
          </View>

          {accounts.length === 0 ? (
            <Card className="items-center py-6">
              <Ionicons name="wallet-outline" size={32} color="#D6D3D1" />
              <Text className="font-sans-medium text-sm text-stone-500 mt-2 mb-3">
                No accounts yet
              </Text>
              <Button
                title="Add Account"
                size="sm"
                onPress={() => router.push("/accounts/new")}
              />
            </Card>
          ) : (
            <View style={{ gap: 8 }}>
              {accounts.slice(0, 4).map((account) => (
                <AccountCard
                  key={account.id}
                  account={account}
                  onPress={() => router.push(`/accounts/${account.id}`)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
