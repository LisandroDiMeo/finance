import { View, Text, ScrollView, Pressable } from "react-native";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect, useMemo } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "@/src/components/ui/Input";
import { Button } from "@/src/components/ui/Button";
import { Select } from "@/src/components/ui/Select";
import { CategoryPicker } from "./CategoryPicker";
import { TagInput } from "./TagInput";
import {
  transactionSchema,
  type TransactionFormData,
} from "@/src/utils/validation";
import type { Account, Category, TransactionType } from "@/src/types";
import { suggestCategory } from "@/src/utils/categories";
import { todayISO } from "@/src/utils/date";

interface TransactionFormProps {
  accounts: Account[];
  categories: Category[];
  onSubmit: (data: TransactionFormData & { tags?: string[] }) => void;
  isLoading?: boolean;
  defaultType?: TransactionType;
}

const TYPE_OPTIONS: { label: string; value: TransactionType; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: "Expense", value: "expense", icon: "arrow-up-outline" },
  { label: "Income", value: "income", icon: "arrow-down-outline" },
  { label: "Transfer", value: "transfer", icon: "swap-horizontal-outline" },
];

export function TransactionForm({
  accounts,
  categories,
  onSubmit,
  isLoading,
  defaultType = "expense",
}: TransactionFormProps) {
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [tags, setTags] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema) as Resolver<TransactionFormData>,
    defaultValues: {
      type: defaultType,
      date: todayISO(),
      account_id: accounts[0]?.id ?? "",
      amount: undefined,
    },
  });

  const currentType = watch("type");
  const description = watch("description");

  const categoryFilterType = currentType === "income" ? "income" as const : "expense" as const;

  // Auto-suggest category based on description
  useEffect(() => {
    if (description && !selectedCategory) {
      const suggested = suggestCategory(description, categories);
      if (suggested) {
        setSelectedCategory(suggested);
        setValue("category_id", suggested.id);
      }
    }
  }, [description]);

  const accountOptions = useMemo(
    () => accounts.map((a) => ({ label: a.name, value: a.id })),
    [accounts]
  );

  const handleFormSubmit = (data: TransactionFormData) => {
    onSubmit({ ...data, tags });
  };

  return (
    <ScrollView className="flex-1 px-4 pt-2" keyboardShouldPersistTaps="handled">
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
              style={isActive ? {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: 2,
              } : undefined}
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

      {/* Account */}
      <Controller
        control={control}
        name="account_id"
        render={({ field: { onChange, value } }) => (
          <Select
            label={currentType === "transfer" ? "From Account" : "Account"}
            options={accountOptions}
            value={value}
            onValueChange={onChange}
            placeholder={accounts.length === 0 ? "Create an account first" : "Select..."}
            error={errors.account_id?.message}
          />
        )}
      />

      {/* Transfer To Account */}
      {currentType === "transfer" && (
        <Controller
          control={control}
          name="to_account_id"
          render={({ field: { onChange, value } }) => (
            <Select
              label="To Account"
              options={accountOptions}
              value={value}
              onValueChange={onChange}
              placeholder={accounts.length === 0 ? "Create an account first" : "Select..."}
            />
          )}
        />
      )}

      {/* Category (hide for transfers) */}
      {currentType !== "transfer" && (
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
                  style={{ backgroundColor: selectedCategory.color ?? "#E7E5E4" }}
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
      )}

      {/* Description */}
      <Controller
        control={control}
        name="description"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Description"
            placeholder="e.g., Grocery store"
            value={value ?? ""}
            onChangeText={onChange}
            onBlur={onBlur}
          />
        )}
      />

      {/* Date */}
      <Controller
        control={control}
        name="date"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Date"
            placeholder="YYYY-MM-DD"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.date?.message}
          />
        )}
      />

      {/* Notes */}
      <Controller
        control={control}
        name="notes"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Notes"
            placeholder="Optional notes..."
            value={value ?? ""}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline
            numberOfLines={3}
          />
        )}
      />

      {/* Tags */}
      <TagInput tags={tags} onTagsChange={setTags} />

      <View className="mt-2 mb-8">
        <Button
          title="Save Transaction"
          onPress={handleSubmit(handleFormSubmit)}
          loading={isLoading}
        />
      </View>

      {/* Category Picker Modal -- rendered outside scroll content */}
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
