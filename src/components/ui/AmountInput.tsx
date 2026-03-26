import { useState, useEffect } from "react";
import { Input } from "./Input";
import { parseCurrencyInput, isValidAmountInput } from "@/src/utils/currency";

interface AmountInputProps {
  label?: string;
  placeholder?: string;
  value: number | undefined;
  onChangeValue: (value: number | undefined) => void;
  onBlur?: () => void;
  error?: string;
  /** Fallback when input is empty or invalid. Defaults to undefined. */
  fallback?: number;
}

/**
 * Numeric input that keeps the raw text visible (so "15." doesn't become "15")
 * while pushing the parsed number to the parent form.
 */
export function AmountInput({
  label,
  placeholder = "0.00",
  value,
  onChangeValue,
  onBlur,
  error,
  fallback,
}: AmountInputProps) {
  const [text, setText] = useState(() =>
    value != null && value !== 0 ? value.toString() : ""
  );

  // Sync from external value changes (e.g. form reset)
  useEffect(() => {
    const parsed = parseCurrencyInput(text);
    if (parsed !== value) {
      setText(value != null && value !== 0 ? value.toString() : "");
    }
  }, [value]);

  const handleChangeText = (raw: string) => {
    if (!isValidAmountInput(raw)) return;
    setText(raw);
    const parsed = parseCurrencyInput(raw);
    onChangeValue(parsed ?? fallback);
  };

  return (
    <Input
      label={label}
      placeholder={placeholder}
      value={text}
      onChangeText={handleChangeText}
      onBlur={onBlur}
      keyboardType="decimal-pad"
      error={error}
    />
  );
}
