import { View, ScrollView } from "react-native";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/src/components/ui/Input";
import { Button } from "@/src/components/ui/Button";
import { Select } from "@/src/components/ui/Select";
import { accountSchema, type AccountFormData } from "@/src/utils/validation";
import type { Account } from "@/src/types";

const ACCOUNT_TYPE_OPTIONS = [
  { label: "Checking", value: "checking" },
  { label: "Savings", value: "savings" },
  { label: "Credit Card", value: "credit_card" },
  { label: "Investment", value: "investment" },
  { label: "Crypto", value: "crypto" },
  { label: "Cash", value: "cash" },
];

const COLOR_OPTIONS = [
  "#F97316", "#3B82F6", "#8B5CF6", "#EC4899",
  "#22C55E", "#EAB308", "#14B8A6", "#EF4444",
];

interface AccountFormProps {
  account?: Account;
  onSubmit: (data: AccountFormData) => void;
  isLoading?: boolean;
}

export function AccountForm({ account, onSubmit, isLoading }: AccountFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema) as Resolver<AccountFormData>,
    defaultValues: {
      name: account?.name ?? "",
      type: account?.type ?? "checking",
      balance: account?.balance ?? 0,
      currency: account?.currency ?? "USD",
      color: account?.color ?? COLOR_OPTIONS[0],
    },
  });

  return (
    <ScrollView className="flex-1 p-4" keyboardShouldPersistTaps="handled">
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Account Name"
            placeholder="e.g., Main Checking"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.name?.message}
            autoFocus
          />
        )}
      />

      <Controller
        control={control}
        name="type"
        render={({ field: { onChange, value } }) => (
          <Select
            label="Account Type"
            options={ACCOUNT_TYPE_OPTIONS}
            value={value}
            onValueChange={onChange}
            error={errors.type?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="balance"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Initial Balance"
            placeholder="0.00"
            value={value?.toString() ?? ""}
            onChangeText={(text) => onChange(parseFloat(text) || 0)}
            onBlur={onBlur}
            keyboardType="decimal-pad"
            error={errors.balance?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="color"
        render={({ field: { onChange, value } }) => (
          <View className="mb-4">
            <View className="flex-row flex-wrap gap-2">
              {COLOR_OPTIONS.map((color) => (
                <View
                  key={color}
                  className={`w-8 h-8 rounded-full ${value === color ? "border-2 border-stone-900" : ""}`}
                  style={{ backgroundColor: color }}
                  onTouchEnd={() => onChange(color)}
                />
              ))}
            </View>
          </View>
        )}
      />

      <View className="mt-4">
        <Button
          title={account ? "Save Changes" : "Create Account"}
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
        />
      </View>
    </ScrollView>
  );
}
