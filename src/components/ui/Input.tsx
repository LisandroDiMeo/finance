import { View, Text, TextInput, type TextInputProps } from "react-native";
import { forwardRef } from "react";

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <View className="mb-3">
        {label && (
          <Text className="font-sans-medium text-sm text-stone-700 mb-1">
            {label}
          </Text>
        )}
        <TextInput
          ref={ref}
          className={`bg-white border rounded-lg px-3 py-2.5 font-sans text-base text-stone-900 ${
            error ? "border-danger" : "border-stone-300"
          } ${className}`}
          placeholderTextColor="#9CA3AF"
          {...props}
        />
        {error && (
          <Text className="font-sans text-xs text-danger mt-1">{error}</Text>
        )}
      </View>
    );
  }
);

Input.displayName = "Input";
