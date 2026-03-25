import { View, Text, Pressable, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useTransactions } from "@/src/hooks/useTransactions";
import { TransactionList } from "@/src/components/transactions/TransactionList";
import { FilterBar } from "@/src/components/transactions/FilterBar";

export default function TransactionsScreen() {
  const router = useRouter();
  const {
    transactions,
    isLoading,
    filters,
    setFilters,
    clearFilters,
    loadMore,
    refresh,
  } = useTransactions();
  const [showSearch, setShowSearch] = useState(false);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3">
        <Text className="font-sans-bold text-xl text-stone-900">
          Transactions
        </Text>
        <View className="flex-row items-center" style={{ gap: 16 }}>
          <Pressable
            onPress={() => setShowSearch(!showSearch)}
            hitSlop={8}
          >
            <Ionicons
              name={showSearch ? "close" : "search-outline"}
              size={22}
              color="#78716C"
            />
          </Pressable>
          <Pressable
            onPress={() => router.push("/transactions/new")}
            hitSlop={8}
          >
            <Ionicons name="add-circle" size={24} color="#F97316" />
          </Pressable>
        </View>
      </View>

      {/* Search */}
      {showSearch && (
        <View className="px-4 pb-2">
          <TextInput
            className="bg-stone-100 rounded-lg px-3 py-2 font-sans text-base"
            placeholder="Search transactions..."
            placeholderTextColor="#9CA3AF"
            value={filters.search ?? ""}
            onChangeText={(text) => setFilters({ search: text || undefined })}
            autoFocus
          />
        </View>
      )}

      {/* Filter pills */}
      <FilterBar
        filters={filters}
        onFilterChange={setFilters}
        onClearAll={clearFilters}
      />

      {/* Transaction list */}
      <View className="flex-1">
        <TransactionList
          transactions={transactions}
          onTransactionPress={(txn) => router.push(`/transactions/${txn.id}`)}
          onAddPress={() => router.push("/transactions/new")}
          onEndReached={loadMore}
          onRefresh={refresh}
          isRefreshing={isLoading}
        />
      </View>
    </SafeAreaView>
  );
}
