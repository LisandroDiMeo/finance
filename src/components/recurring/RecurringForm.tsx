import { View, Text, ScrollView, Pressable } from "react-native";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "@/src/components/ui/Input";
import { Button } from "@/src/components/ui/Button";
import { Select } from "@/src/components/ui/Select";
import { CategoryPicker } from "@/src/components/transactions/CategoryPicker";
import {
  recurringSchema,
  type RecurringFormData,
} from "@/src/utils/validation";
import type { Account, Category, TransactionType } from "@/src/types";
import { todayISO } from "@/src/utils/date";

interface RecurringFormProps {
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: RecurringFormData) => void;
  isLoading?: boolean;
  initialValues?: Partial<RecurringFormData>;
}

const TYPE_OPTIONS: {
  label: string;
  value: "income" | "expense";
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { label: "Expense", value: "expense", icon: "arrow-up-outline" },
  { label: "Income", value: "income", icon: "arrow-down-outline" },
];

const FREQUENCY_OPTIONS = [
  { label: "Daily", value: "daily" },
  { label: "Weekly", value: "weekly" },
  { label: "Every 2 weeks", value: "biweekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
];

export function RecurringForm({
  accounts,
  categories,
  onSubmit,
  isLoading,
  initialValues,
}: RecurringFormProps) {
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null
  );

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RecurringFormData>({
    resolver: zodResolver(recurringSchema) as Resolver<RecurringFormData>,
    defaultValues: {
      type: "expense",
      frequency: "monthly",
      next_date: todayISO(),
      account_id: accounts[0]?.id ?? "",
      amount: undefined,
      description: "",
      ...initialValues,
    },
  });

  const currentType = watch("type");
  const categoryFilterType =
    currentType === "income" ? ("income" as const) : ("expense" as const);

  const accountOptions = useMemo(
    () => accounts.map((a) => ({ label: a.name, value: a.id })),
    [accounts]
  );

  return (
    <ScrollView
      className="flex-1 px-4 pt-2"
      keyboardShouldPersistTaps="handled"
    >
      {/* Type Toggle */}
      <View className="flex-row mb-5 bg-stone-100 rounded-xl p-1">
        {TYPE_OPTIONS.map((option) => {
          const isActive = currentType === option.value;
          return (
            <Pressable
              key={option.value}
              className={`flex-1 flex-row items-center justify-center py-2.5 rounded-lg ${
                isActive ? "bg-white" : ""
              }`}
              style={
                isActive
                  ? {
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: 2,
                    }
                  : undefined
              }
              onPress={() => setValue("type", option.value)}
            >
              <Ionicons
                name={option.icon}
                size={14}
                color={isActive ? "#F97316" : "#78716C"}
              />
              <Text
                className={`font-sans-medium text-xs ml-1 ${
                  isActive ? "text-primary" : "text-stone-500"
                }`}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Amount */}
      <Controller
        control={control}
        name="amount"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Amount"
            placeholder="0.00"
            value={value?.toString() ?? ""}
            onChangeText={(text) => onChange(parseFloat(text) || undefined)}
            onBlur={onBlur}
            keyboardType="decimal-pad"
            error={errors.amount?.message}
          />
        )}
      />

      {/* Description */}
      <Controller
        control={control}
        name="description"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Description"
            placeholder="e.g., Netflix, Rent, Salary"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.description?.message}
          />
        )}
      />

      {/* Account */}
      <Controller
        control={control}
        name="account_id"
        render={({ field: { onChange, value } }) => (
          <Select
            label="Account"
            options={accountOptions}
            value={value}
            onValueChange={onChange}
            placeholder={
              accounts.length === 0 ? "Create an account first" : "Select..."
            }
            error={errors.account_id?.message}
          />
        )}
      />

      {/* Category */}
      <View className="mb-3">
        <Text className="font-sans-medium text-sm text-stone-700 mb-1">
          Category
        </Text>
        <Pressable
          className="bg-white border border-stone-300 rounded-lg px-3 py-2.5 flex-row items-center justify-between"
          onPress={() => setShowCategoryPicker(true)}
        >
          {selectedCategory ? (
            <View className="flex-row items-center">
              <View
                className="w-6 h-6 rounded-full items-center justify-center mr-2"
                style={{
                  backgroundColor: selectedCategory.color ?? "#E7E5E4",
                }}
              >
                <Ionicons
                  name={
                    (selectedCategory.icon as keyof typeof Ionicons.glyphMap) ??
                    "ellipsis-horizontal"
                  }
                  size={12}
                  color="#fff"
                />
              </View>
              <Text className="font-sans text-base text-stone-900">
                {selectedCategory.name}
              </Text>
            </View>
          ) : (
            <Text className="font-sans text-base text-stone-400">
              Select category...
            </Text>
          )}
          <Ionicons name="chevron-down" size={18} color="#78716C" />
        </Pressable>
      </View>

      {/* Frequency */}
      <Controller
        control={control}
        name="frequency"
        render={({ field: { onChange, value } }) => (
          <Select
            label="Frequency"
            options={FREQUENCY_OPTIONS}
            value={value}
            onValueChange={onChange}
            error={errors.frequency?.message}
          />
        )}
      />

      {/* Start / Next Date */}
      <Controller
        control={control}
        name="next_date"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Start Date"
            placeholder="YYYY-MM-DD"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.next_date?.message}
          />
        )}
      />

      {/* End Date */}
      <Controller
        control={control}
        name="end_date"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="End Date (optional)"
            placeholder="YYYY-MM-DD"
            value={value ?? ""}
            onChangeText={(text) => onChange(text || undefined)}
            onBlur={onBlur}
          />
        )}
      />

      <View className="mt-2 mb-8">
        <Button
          title={initialValues ? "Update Recurring" : "Save Recurring"}
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
        />
      </View>

      {/* Category Picker Modal */}
      {showCategoryPicker && (
        <CategoryPicker
          categories={categories}
          selectedId={selectedCategory?.id}
          onSelect={(cat) => {
            setSelectedCategory(cat);
            setValue("category_id", cat.id);
          }}
          visible={showCategoryPicker}
          onClose={() => setShowCategoryPicker(false)}
          filterType={categoryFilterType}
        />
      )}
    </ScrollView>
  );
}
