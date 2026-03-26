import { View, Text, Pressable } from "react-native";
import { useState, useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Modal } from "@/src/components/ui/Modal";
import { Button } from "@/src/components/ui/Button";
import { AmountInput } from "@/src/components/ui/AmountInput";
import { formatCurrency } from "@/src/utils/currency";
import type { Goal } from "@/src/types";

const QUICK_AMOUNTS = [10, 25, 50, 100, 500];

interface ContributionModalProps {
  visible: boolean;
  onClose: () => void;
  goal: Goal;
  initialMode?: "add" | "withdraw";
  onContribute: (amount: number) => Promise<void>;
  onWithdraw: (amount: number) => Promise<void>;
  linkedAccountName?: string;
  linkedAccountBalance?: number;
}

export function ContributionModal({
  visible,
  onClose,
  goal,
  initialMode = "add",
  onContribute,
  onWithdraw,
  linkedAccountName,
  linkedAccountBalance,
}: ContributionModalProps) {
  const [mode, setMode] = useState<"add" | "withdraw">(initialMode);
  const [amount, setAmount] = useState<number | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setMode(initialMode);
      setAmount(undefined);
      setError(null);
    }
  }, [visible, initialMode]);

  const safeAmount = amount ?? 0;
  const projectedBalance =
    mode === "add"
      ? goal.current_amount + safeAmount
      : goal.current_amount - safeAmount;
  const isOverdraft = mode === "withdraw" && safeAmount > goal.current_amount;
  const isAccountOverdraft =
    mode === "add" &&
    linkedAccountBalance !== undefined &&
    safeAmount > linkedAccountBalance;
  const isValid = safeAmount > 0 && !isOverdraft && !isAccountOverdraft;

  const handleConfirm = async () => {
    if (!isValid) return;
    setIsLoading(true);
    setError(null);
    try {
      if (mode === "add") {
        await onContribute(safeAmount);
      } else {
        await onWithdraw(safeAmount);
      }
      setAmount(undefined);
      onClose();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setAmount(undefined);
    setError(null);
    setMode("add");
    onClose();
  };

  const handleModeSwitch = (newMode: "add" | "withdraw") => {
    setMode(newMode);
    setAmount(undefined);
    setError(null);
  };

  return (
    <Modal visible={visible} onClose={handleClose} title="Contribute to Goal">
      {/* Mode toggle */}
      <View className="flex-row bg-stone-100 rounded-lg p-1 mb-4">
        <Pressable
          className="flex-1 py-2 rounded-md items-center"
          style={mode === "add" ? { backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 } : undefined}
          onPress={() => handleModeSwitch("add")}
        >
          <Text
            className="font-sans-semibold text-sm"
            style={{ color: mode === "add" ? "#F97316" : "#78716c" }}
          >
            Add Funds
          </Text>
        </Pressable>
        <Pressable
          className="flex-1 py-2 rounded-md items-center"
          style={mode === "withdraw" ? { backgroundColor: "#fff", shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 } : undefined}
          onPress={() => handleModeSwitch("withdraw")}
        >
          <Text
            className="font-sans-semibold text-sm"
            style={{ color: mode === "withdraw" ? "#F97316" : "#78716c" }}
          >
            Withdraw
          </Text>
        </Pressable>
      </View>

      {/* Linked account info */}
      {linkedAccountName && (
        <View className="bg-orange-50 rounded-lg p-3 mb-4 flex-row items-center">
          <Ionicons name="wallet-outline" size={16} color="#F97316" />
          <Text className="font-sans text-sm text-stone-600 ml-2 flex-1">
            {mode === "add" ? "Funds from" : "Return to"}{" "}
            <Text className="font-sans-semibold text-stone-900">
              {linkedAccountName}
            </Text>
            {linkedAccountBalance !== undefined && (
              <Text className="font-sans text-stone-500">
                {" "}(bal: {formatCurrency(linkedAccountBalance)})
              </Text>
            )}
          </Text>
        </View>
      )}

      {/* Amount input */}
      <AmountInput
        label="Amount"
        placeholder="0.00"
        value={amount}
        onChangeValue={setAmount}
        error={
          isOverdraft
            ? "Insufficient funds"
            : isAccountOverdraft
            ? "Exceeds account balance"
            : error ?? undefined
        }
      />

      {/* Quick amount chips */}
      <View className="flex-row flex-wrap gap-2 mb-4">
        {QUICK_AMOUNTS.map((quickAmount) => {
          const selected = safeAmount === quickAmount;
          return (
            <Pressable
              key={quickAmount}
              className="px-3 py-1.5 rounded-full border"
              style={{
                borderColor: selected ? "#F97316" : "#D6D3D1",
                backgroundColor: selected ? "rgba(249,115,22,0.1)" : "transparent",
              }}
              onPress={() => setAmount(quickAmount)}
            >
              <Text
                className="font-sans-medium text-sm"
                style={{ color: selected ? "#F97316" : "#57534e" }}
              >
                ${quickAmount}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Projected balance */}
      {safeAmount > 0 && (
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
              className="font-sans-bold text-sm"
              style={{ color: isOverdraft ? "#EF4444" : "#1c1917" }}
            >
              {formatCurrency(projectedBalance)}
            </Text>
          </View>
        </View>
      )}

      <Button
        title={
          mode === "add"
            ? `Add ${safeAmount > 0 ? formatCurrency(safeAmount) : "Funds"}`
            : `Withdraw ${safeAmount > 0 ? formatCurrency(safeAmount) : "Funds"}`
        }
        onPress={handleConfirm}
        loading={isLoading}
        disabled={!isValid}
      />
    </Modal>
  );
}
