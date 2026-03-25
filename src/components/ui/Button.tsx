import {
  Pressable,
  Text,
  ActivityIndicator,
  type PressableProps,
} from "react-native";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "children"> {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary",
  secondary: "bg-stone-200",
  outline: "bg-transparent border border-stone-300",
  ghost: "bg-transparent",
  danger: "bg-danger",
};

const variantTextClasses: Record<ButtonVariant, string> = {
  primary: "text-white",
  secondary: "text-stone-900",
  outline: "text-stone-900",
  ghost: "text-primary",
  danger: "text-white",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5",
  md: "px-4 py-2.5",
  lg: "px-6 py-3.5",
};

const sizeTextClasses: Record<ButtonSize, string> = {
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
};

export function Button({
  title,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      className={`rounded-lg items-center justify-center flex-row ${variantClasses[variant]} ${sizeClasses[size]} ${isDisabled ? "opacity-50" : ""}`}
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <ActivityIndicator
          size="small"
          color={variant === "primary" || variant === "danger" ? "#fff" : "#F97316"}
          style={{ marginRight: 8 }}
        />
      )}
      <Text
        className={`font-sans-semibold ${variantTextClasses[variant]} ${sizeTextClasses[size]}`}
      >
        {title}
      </Text>
    </Pressable>
  );
}
