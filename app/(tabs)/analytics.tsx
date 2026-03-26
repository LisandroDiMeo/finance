import { View, Text, ScrollView, ActivityIndicator, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAnalytics } from "@/src/hooks/useAnalytics";
import { PeriodSelector } from "@/src/components/analytics/PeriodSelector";
import { SummaryCards } from "@/src/components/analytics/SummaryCards";
import { InsightCards } from "@/src/components/analytics/InsightCard";
import { CategoryPieChart } from "@/src/components/analytics/CategoryPieChart";
import { IncomeExpenseTrendChart } from "@/src/components/analytics/IncomeExpenseTrendChart";
import { CashFlowChart } from "@/src/components/analytics/CashFlowChart";
import { CategoryComparisonChart } from "@/src/components/analytics/CategoryComparisonChart";
import { TopSpendingList } from "@/src/components/analytics/TopSpendingList";

export default function AnalyticsScreen() {
  const { data, isLoading, period, setPeriod, navigatePeriod, periodLabel } = useAnalytics();
  const { width: screenWidth } = useWindowDimensions();
  const chartWidth = screenWidth - 32; // account for mx-4 padding

  return (
    <SafeAreaView className="flex-1 bg-background" edges={["top"]}>
      {/* Header */}
      <View className="px-4 py-3">
        <Text className="font-sans-bold text-2xl text-stone-900">
          Analytics
        </Text>
      </View>

      <PeriodSelector
        period={period}
        periodLabel={periodLabel}
        onChangePeriod={setPeriod}
        onPrevious={() => navigatePeriod("prev")}
        onNext={() => navigatePeriod("next")}
      />

      {isLoading || !data ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#F97316" />
        </View>
      ) : data.summary.transactionCount === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="analytics-outline" size={48} color="#D6D3D1" />
          <Text className="font-sans-semibold text-lg text-stone-500 mt-3 text-center">
            No transactions yet
          </Text>
          <Text className="font-sans text-sm text-stone-400 mt-1 text-center">
            Start adding transactions to see your spending insights
          </Text>
        </View>
      ) : (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          <SummaryCards summary={data.summary} />
          <InsightCards data={data} />
          <CategoryPieChart data={data.categorySpending} />
          <IncomeExpenseTrendChart data={data.trend} width={chartWidth} />
          <CashFlowChart data={data.cashFlow} width={chartWidth} />
          <CategoryComparisonChart data={data.comparison} />
          <TopSpendingList data={data.topMerchants} />
          <View className="h-8" />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
