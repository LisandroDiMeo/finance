import { View, Text, ScrollView, Switch } from "react-native";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import { Input } from "@/src/components/ui/Input";
import { Button } from "@/src/components/ui/Button";
import { Select } from "@/src/components/ui/Select";
import { CategoryPicker } from "@/src/components/transactions/CategoryPicker";
import { budgetSchema, type BudgetFormData } from "@/src/utils/validation";
import type { Category } from "@/src/types";
import { todayISO } from "@/src/utils/date";

interface BudgetFormProps {
  categories: Category[];
  onSubmit: (data: BudgetFormData) => void;
  isLoading?: boolean;
  defaultValues?: Partial<BudgetFormData>;
}

const PERIOD_OPTIONS = [
  { label: "Monthly", value: "monthly" },
  { label: "Weekly", value: "weekly" },
  { label: "Yearly", value: "yearly" },
];

export function BudgetForm({
  categories,
  onSubmit,
  isLoading,
  defaultValues,
}: BudgetFormProps) {
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    () => {
      if (defaultValues?.category_id) {
        return categories.find((c) => c.id === defaultValues.category_id) ?? null;
      }
      return null;
    }
  );

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BudgetFormData>({
    resolver: zodResolver(budgetSchema) as Resolver<BudgetFormData>,
    defaultValues: {
      period: "monthly",
      rollover: false,
      start_date: todayISO(),
      ...defaultValues,
    },
  });

  return (
    <ScrollView className="flex-1 px-4 pt-2" keyboardShouldPersistTaps="handled">
      {/* Category */}
      <View className="mb-3">
        <Text className="font-sans-medium text-sm text-stone-700 mb-1">
          Category
        </Text>
        <Pressable
          className={`bg-white border rounded-lg px-3 py-2.5 flex-row items-center justify-between ${
            errors.category_id ? "border-danger" : "border-stone-300"
          }`}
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
              Select expense category...
            </Text>
          )}
          <Ionicons name="chevron-down" size={18} color="#78716C" />
        </Pressable>
        {errors.category_id && (
          <Text className="font-sans text-xs text-danger mt-1">
            {errors.category_id.message}
          </Text>
        )}
      </View>

      {/* Amount */}
      <Controller
        control={control}
        name="amount"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Budget Amount"
            placeholder="0.00"
            value={value?.toString() ?? ""}
            onChangeText={(text) => onChange(parseFloat(text) || undefined)}
            onBlur={onBlur}
            keyboardType="decimal-pad"
            error={errors.amount?.message}
          />
        )}
      />

      {/* Period */}
      <Controller
        control={control}
        name="period"
        render={({ field: { onChange, value } }) => (
          <Select
            label="Period"
            options={PERIOD_OPTIONS}
            value={value}
            onValueChange={onChange}
            error={errors.period?.message}
          />
        )}
      />

      {/* Start Date */}
      <Controller
        control={control}
        name="start_date"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Start Date"
            placeholder="YYYY-MM-DD"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.start_date?.message}
          />
        )}
      />

      {/* Rollover Toggle */}
      <Controller
        control={control}
        name="rollover"
        render={({ field: { onChange, value } }) => (
          <View className="flex-row items-center justify-between mb-3 py-2">
            <View className="flex-1 mr-3">
              <Text className="font-sans-medium text-sm text-stone-700">
                Rollover unused budget
              </Text>
              <Text className="font-sans text-xs text-stone-500 mt-0.5">
                Carry unspent amount to the next period
              </Text>
            </View>
            <Switch
              value={value}
              onValueChange={onChange}
              trackColor={{ false: "#D6D3D1", true: "#FDBA74" }}
              thumbColor={value ? "#F97316" : "#fff"}
            />
          </View>
        )}
      />

      <View className="mt-2 mb-8">
        <Button
          title="Save Budget"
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
          filterType="expense"
        />
      )}
    </ScrollView>
  );
}
