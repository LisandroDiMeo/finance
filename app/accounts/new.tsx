import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useAccounts } from "@/src/hooks/useAccounts";
import { AccountForm } from "@/src/components/accounts/AccountForm";
import type { AccountFormData } from "@/src/utils/validation";

export default function NewAccountScreen() {
  const router = useRouter();
  const { createAccount } = useAccounts();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: AccountFormData) => {
    setIsLoading(true);
    try {
      await createAccount(data);
      router.back();
    } catch (e) {
      Alert.alert("Error", (e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="close" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-semibold text-lg text-stone-900">
          New Account
        </Text>
        <View className="w-6" />
      </View>

      <AccountForm onSubmit={handleSubmit} isLoading={isLoading} />
    </SafeAreaView>
  );
}
