import { Text, type TextProps } from "react-native";
import { formatCurrency } from "@/src/utils/currency";

interface AmountTextProps extends TextProps {
  amount: number;
  currency?: string;
  colorize?: boolean;
  size?: "sm" | "md" | "lg" | "xl";
}

const sizeClasses = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-xl",
  xl: "text-3xl",
};

export function AmountText({
  amount,
  currency = "USD",
  colorize = true,
  size = "md",
  className = "",
  ...props
}: AmountTextProps) {
  const colorClass = colorize
    ? amount > 0
      ? "text-success"
      : amount < 0
        ? "text-danger"
        : "text-stone-900"
    : "text-stone-900";

  return (
    <Text
      className={`font-sans-bold ${sizeClasses[size]} ${colorClass} ${className}`}
      {...props}
    >
      {formatCurrency(amount, currency)}
    </Text>
  );
}
