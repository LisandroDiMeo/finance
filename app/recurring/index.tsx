import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useRecurring } from "@/src/hooks/useRecurring";
import { RecurringList } from "@/src/components/recurring/RecurringList";
import type { RecurringTransaction } from "@/src/types";

export default function RecurringScreen() {
  const router = useRouter();
  const {
    recurring,
    monthlyTotal,
    isLoading,
    refresh,
    deactivateRecurring,
    deleteRecurring,
  } = useRecurring();

  const handleItemPress = (item: RecurringTransaction) => {
    Alert.alert(item.description, `${item.is_active ? "Active" : "Inactive"}`, [
      { text: "Cancel", style: "cancel" },
      ...(item.is_active
        ? [
            {
              text: "Deactivate",
              onPress: () => deactivateRecurring(item.id),
            },
          ]
        : []),
      {
        text: "Delete",
        style: "destructive" as const,
        onPress: () =>
          Alert.alert(
            "Delete Recurring",
            "Are you sure? This won't affect existing transactions.",
            [
              { text: "Cancel", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: () => deleteRecurring(item.id),
              },
            ]
          ),
      },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#1C1917" />
        </Pressable>
        <Text className="font-sans-bold text-xl text-stone-900">
          Recurring
        </Text>
        <Pressable
          onPress={() => router.push("/recurring/new")}
          hitSlop={8}
        >
          <Ionicons name="add-circle" size={24} color="#F97316" />
        </Pressable>
      </View>

      {/* List */}
      <View className="flex-1">
        <RecurringList
          recurring={recurring}
          monthlyTotal={monthlyTotal}
          onItemPress={handleItemPress}
          onAddPress={() => router.push("/recurring/new")}
          onRefresh={refresh}
          isRefreshing={isLoading}
        />
      </View>
    </SafeAreaView>
  );
}
