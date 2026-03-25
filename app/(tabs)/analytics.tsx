import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AnalyticsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 items-center justify-center px-base">
        <Text className="font-sans-bold text-2xl text-stone-900">
          Analytics
        </Text>
        <Text className="font-sans text-base text-stone-500 mt-2">
          Your spending insights will appear here
        </Text>
      </View>
    </SafeAreaView>
  );
}
