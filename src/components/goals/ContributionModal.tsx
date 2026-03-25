import { View, Text, Pressable } from "react-native";
import { useState } from "react";
import { Modal } from "@/src/components/ui/Modal";
import { Input } from "@/src/components/ui/Input";
import { Button } from "@/src/components/ui/Button";
import { formatCurrency } from "@/src/utils/currency";
import type { Goal } from "@/src/types";

const QUICK_AMOUNTS = [10, 25, 50, 100, 500];

interface ContributionModalProps {
  visible: boolean;
  onClose: () => void;
  goal: Goal;
  onContribute: (amount: number) => Promise<void>;
  onWithdraw: (amount: number) => Promise<void>;
}

export function ContributionModal({
  visible,
  onClose,
  goal,
  onContribute,
  onWithdraw,
}: ContributionModalProps) {
  const [mode, setMode] = useState<"add" | "withdraw">("add");
  const [amountText, setAmountText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const amount = parseFloat(amountText) || 0;
  const projectedBalance =
    mode === "add"
      ? goal.current_amount + amount
      : goal.current_amount - amount;
  const isOverdraft = mode === "withdraw" && amount > goal.current_amount;
  const isValid = amount > 0 && !isOverdraft;

  const handleConfirm = async () => {
    if (!isValid) return;
    setIsLoading(true);
    setError(null);
    try {
      if (mode === "add") {
        await onContribute(amount);
      } else {
        await onWithdraw(amount);
      }
      setAmountText("");
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setAmountText("");
    setError(null);
    setMode("add");
    onClose();
  };

  return (
    <Modal visible={visible} onClose={handleClose} title="Contribute to Goal">
      {/* Mode toggle */}
      <View className="flex-row bg-stone-100 rounded-lg p-1 mb-4">
        <Pressable
          className={`flex-1 py-2 rounded-md items-center ${mode === "add" ? "bg-white shadow-sm" : ""}`}
          onPress={() => setMode("add")}
        >
          <Text
            className={`font-sans-semibold text-sm ${mode === "add" ? "text-primary" : "text-stone-500"}`}
          >
            Add Funds
          </Text>
        </Pressable>
        <Pressable
          className={`flex-1 py-2 rounded-md items-center ${mode === "withdraw" ? "bg-white shadow-sm" : ""}`}
          onPress={() => setMode("withdraw")}
        >
          <Text
            className={`font-sans-semibold text-sm ${mode === "withdraw" ? "text-primary" : "text-stone-500"}`}
          >
            Withdraw
          </Text>
        </Pressable>
      </View>

      {/* Amount input */}
      <Input
        label="Amount"
        placeholder="0.00"
        value={amountText}
        onChangeText={setAmountText}
        keyboardType="decimal-pad"
        error={isOverdraft ? "Insufficient funds" : error ?? undefined}
      />

      {/* Quick amount chips */}
      <View className="flex-row flex-wrap gap-2 mb-4">
        {QUICK_AMOUNTS.map((quickAmount) => (
          <Pressable
            key={quickAmount}
            className={`px-3 py-1.5 rounded-full border ${
              amount === quickAmount
                ? "border-primary bg-primary/10"
                : "border-stone-300"
            }`}
            onPress={() => setAmountText(quickAmount.toString())}
          >
            <Text
              className={`font-sans-medium text-sm ${
                amount === quickAmount ? "text-primary" : "text-stone-600"
              }`}
            >
              ${quickAmount}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Projected balance */}
      {amount > 0 && (
        <View className="bg-stone-50 rounded-lg p-3 mb-4">
          <View className="flex-row justify-between mb-1">
            <Text className="font-sans text-sm text-stone-500">Current</Text>
            <Text className="font-sans-medium text-sm text-stone-700">
              {formatCurrency(goal.current_amount)}
            </Text>
          </View>
          <View className="flex-row justify-between">
            <Text className="font-sans text-sm text-stone-500">After</Text>
            <Text
              className={`font-sans-bold text-sm ${isOverdraft ? "text-danger" : "text-stone-900"}`}
            >
              {formatCurrency(projectedBalance)}
            </Text>
          </View>
        </View>
      )}

      <Button
        title={
          mode === "add"
            ? `Add ${amount > 0 ? formatCurrency(amount) : "Funds"}`
            : `Withdraw ${amount > 0 ? formatCurrency(amount) : "Funds"}`
        }
        onPress={handleConfirm}
        loading={isLoading}
        disabled={!isValid}
      />
    </Modal>
  );
}
