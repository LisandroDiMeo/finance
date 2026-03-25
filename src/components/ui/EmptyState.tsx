import { View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = "folder-open-outline",
  title,
  message,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center p-8">
      <Ionicons name={icon} size={48} color="#D6D3D1" />
      <Text className="font-sans-semibold text-lg text-stone-700 mt-4 text-center">
        {title}
      </Text>
      {message && (
        <Text className="font-sans text-sm text-stone-500 mt-1 text-center">
          {message}
        </Text>
      )}
      {actionLabel && onAction && (
        <View className="mt-4">
          <Button title={actionLabel} onPress={onAction} size="sm" />
        </View>
      )}
    </View>
  );
}
