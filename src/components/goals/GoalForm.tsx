import { View, Text, ScrollView, Pressable } from "react-native";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Ionicons } from "@expo/vector-icons";
import { Input } from "@/src/components/ui/Input";
import { Button } from "@/src/components/ui/Button";
import { Select } from "@/src/components/ui/Select";
import { goalSchema, type GoalFormData } from "@/src/utils/validation";
import type { Account, Goal } from "@/src/types";

export const GOAL_ICON_OPTIONS: {
  name: keyof typeof Ionicons.glyphMap;
  label: string;
}[] = [
  { name: "flag", label: "Flag" },
  { name: "car", label: "Car" },
  { name: "home", label: "Home" },
  { name: "airplane", label: "Travel" },
  { name: "school", label: "Education" },
  { name: "gift", label: "Gift" },
  { name: "heart", label: "Health" },
  { name: "trophy", label: "Goal" },
  { name: "star", label: "Star" },
  { name: "diamond", label: "Luxury" },
  { name: "game-controller", label: "Fun" },
  { name: "musical-notes", label: "Music" },
  { name: "fitness", label: "Fitness" },
  { name: "camera", label: "Camera" },
  { name: "laptop", label: "Tech" },
  { name: "paw", label: "Pet" },
];

const COLOR_OPTIONS = [
  "#F97316", "#3B82F6", "#8B5CF6", "#EC4899",
  "#22C55E", "#EAB308", "#14B8A6", "#EF4444",
];

interface GoalFormProps {
  goal?: Goal;
  accounts?: Account[];
  onSubmit: (data: GoalFormData) => void;
  isLoading?: boolean;
}

export function GoalForm({ goal, accounts, onSubmit, isLoading }: GoalFormProps) {
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<GoalFormData>({
    resolver: zodResolver(goalSchema) as Resolver<GoalFormData>,
    defaultValues: {
      name: goal?.name ?? "",
      target_amount: goal?.target_amount ?? 0,
      current_amount: goal?.current_amount ?? 0,
      target_date: goal?.target_date ?? undefined,
      account_id: goal?.account_id ?? undefined,
      icon: goal?.icon ?? "flag",
      color: goal?.color ?? COLOR_OPTIONS[0],
    },
  });

  const accountOptions = (accounts ?? []).map((a) => ({
    label: a.name,
    value: a.id,
  }));

  return (
    <ScrollView className="flex-1 p-4" keyboardShouldPersistTaps="handled">
      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Goal Name"
            placeholder="e.g., Emergency Fund"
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
        name="target_amount"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Target Amount"
            placeholder="0.00"
            value={value?.toString() ?? ""}
            onChangeText={(text) => onChange(parseFloat(text) || 0)}
            onBlur={onBlur}
            keyboardType="decimal-pad"
            error={errors.target_amount?.message}
          />
        )}
      />

      {!goal && (
        <Controller
          control={control}
          name="current_amount"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Starting Amount"
              placeholder="0.00"
              value={value?.toString() ?? ""}
              onChangeText={(text) => onChange(parseFloat(text) || 0)}
              onBlur={onBlur}
              keyboardType="decimal-pad"
              error={errors.current_amount?.message}
            />
          )}
        />
      )}

      <Controller
        control={control}
        name="target_date"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Target Date (optional)"
            placeholder="YYYY-MM-DD"
            value={value ?? ""}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.target_date?.message}
          />
        )}
      />

      {accountOptions.length > 0 && (
        <Controller
          control={control}
          name="account_id"
          render={({ field: { onChange, value } }) => (
            <Select
              label="Linked Account (optional)"
              options={accountOptions}
              value={value}
              onValueChange={onChange}
              placeholder="None"
            />
          )}
        />
      )}

      {/* Icon picker */}
      <Controller
        control={control}
        name="icon"
        render={({ field: { onChange, value } }) => (
          <View className="mb-4">
            <Text className="font-sans-medium text-sm text-stone-700 mb-2">
              Icon
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {GOAL_ICON_OPTIONS.map((opt) => (
                <Pressable
                  key={opt.name}
                  className={`w-10 h-10 rounded-full items-center justify-center ${
                    value === opt.name
                      ? "bg-primary"
                      : "bg-stone-100"
                  }`}
                  onPress={() => onChange(opt.name)}
                >
                  <Ionicons
                    name={opt.name}
                    size={20}
                    color={value === opt.name ? "#fff" : "#78716C"}
                  />
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      />

      {/* Color picker */}
      <Controller
        control={control}
        name="color"
        render={({ field: { onChange, value } }) => (
          <View className="mb-4">
            <Text className="font-sans-medium text-sm text-stone-700 mb-2">
              Color
            </Text>
            <View className="flex-row flex-wrap gap-2">
              {COLOR_OPTIONS.map((color) => (
                <View
                  key={color}
                  className={`w-8 h-8 rounded-full ${
                    value === color ? "border-2 border-stone-900" : ""
                  }`}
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
          title={goal ? "Save Changes" : "Create Goal"}
          onPress={handleSubmit(onSubmit)}
          loading={isLoading}
        />
      </View>
    </ScrollView>
  );
}
