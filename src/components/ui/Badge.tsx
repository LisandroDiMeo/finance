import { View, Text } from "react-native";

interface BadgeProps {
  label: string;
  color?: string;
  variant?: "filled" | "outline";
}

export function Badge({
  label,
  color = "#F97316",
  variant = "filled",
}: BadgeProps) {
  if (variant === "outline") {
    return (
      <View
        className="rounded-full px-2.5 py-0.5 border"
        style={{ borderColor: color }}
      >
        <Text className="font-sans-medium text-xs" style={{ color }}>
          {label}
        </Text>
      </View>
    );
  }

  return (
    <View className="rounded-full px-2.5 py-0.5" style={{ backgroundColor: color }}>
      <Text className="font-sans-medium text-xs text-white">{label}</Text>
    </View>
  );
}
