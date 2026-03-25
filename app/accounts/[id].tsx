import { View, Text, Pressable, Alert, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useAccounts } from "@/src/hooks/useAccounts";
import { AccountForm } from "@/src/components/accounts/AccountForm";
import { AmountText } from "@/src/components/ui/AmountText";
import { Card } from "@/src/components/ui/Card";
import { Button } from "@/src/components/ui/Button";
import type { AccountFormData } from "@/src/utils/validation";
import { TYPE_CONFIG } from "@/src/components/accounts/AccountCard";

export default function AccountDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accounts, updateAccount, deleteAccount } = useAccounts();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const account = accounts.find((a) => a.id === id);

  if (!account) {
    return (
      <SafeAreaView className="flex-1 bg-background items-center justify-center">
        <Text className="font-sans text-base text-stone-500">
          Account not found
        </Text>
      </SafeAreaView>
    );
  }

  const handleUpdate = async (data: AccountFormData) => {
    setIsLoading(true);
    try {
      await updateAccount(account.id, data);
      setIsEditing(false);
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      "Archive Account",
      `Are you sure you want to archive "${account.name}"? This will hide it from your accounts list.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Archive",
          style: "destructive",
          onPress: async () => {
            await deleteAccount(account.id);
            router.back();
          },
        },
      ]
    );
  };

  const config = TYPE_CONFIG[account.type];

  if (isEditing) {
    return (
      <SafeAreaView className="flex-1 bg-background">
        <View className="flex-row items-center justify-between px-4 py-3">
          <Pressable onPress={() => setIsEditing(false)} hitSlop={8}>
            <Ionicons name="close" size={24} color="#1C1917" />
          </Pressable>
          <Text className="font-sans-semibold text-lg text-stone-900">
            Edit Account
          </Text>
          <View className="w-6" />
        </View>
        <AccountForm
          account={account}
          onSubmit={handleUpdate}
          isLoading={isLoading}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          {account.name}
        </Text>
        <Pressable onPress={() => setIsEditing(true)} hitSlop={8}>
          <Ionicons name="pencil" size={22} color="#F97316" />
        </Pressable>
      </View>

      <ScrollView className="flex-1 px-4">
        <Card className="items-center py-6 mb-4">
          <View
            className="w-14 h-14 rounded-full items-center justify-center mb-3"
            style={{ backgroundColor: account.color ?? "#F97316" }}
          >
            <Ionicons name={config.icon} size={28} color="#fff" />
          </View>
          <Text className="font-sans text-sm text-stone-500 mb-1">
            {config.label}
          </Text>
          <AmountText
            amount={account.balance}
            currency={account.currency}
            size="xl"
            colorize={false}
          />
        </Card>

        <Card className="mb-4">
          <Text className="font-sans-semibold text-base text-stone-900 mb-3">
            Recent Transactions
          </Text>
          <Text className="font-sans text-sm text-stone-500">
            Transactions for this account will appear here
          </Text>
        </Card>

        <Button
          title="Archive Account"
          variant="danger"
          onPress={handleDelete}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
