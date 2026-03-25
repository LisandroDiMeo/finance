import { View, Text, Pressable, Modal, FlatList } from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";

interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  label?: string;
  options: SelectOption[];
  value: string | undefined;
  onValueChange: (value: string) => void;
  placeholder?: string;
  error?: string;
}

export function Select({
  label,
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  error,
}: SelectProps) {
  const [visible, setVisible] = useState(false);
  const selectedOption = options.find((o) => o.value === value);

  return (
    <View className="mb-3">
      {label && (
        <Text className="font-sans-medium text-sm text-stone-700 mb-1">
          {label}
        </Text>
      )}
      <Pressable
        className={`bg-white border rounded-lg px-3 py-2.5 flex-row items-center justify-between ${
          error ? "border-danger" : "border-stone-300"
        }`}
        onPress={() => setVisible(true)}
      >
        <Text
          className={`font-sans text-base ${selectedOption ? "text-stone-900" : "text-stone-400"}`}
        >
          {selectedOption?.label ?? placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color="#78716C" />
      </Pressable>
      {error && (
        <Text className="font-sans text-xs text-danger mt-1">{error}</Text>
      )}

      <Modal visible={visible} transparent animationType="slide">
        <Pressable
          className="flex-1 bg-black/50 justify-end"
          onPress={() => setVisible(false)}
        >
          <Pressable className="bg-white rounded-t-2xl max-h-[60%]">
            <View className="p-4 border-b border-stone-200">
              <Text className="font-sans-semibold text-lg text-stone-900 text-center">
                {label ?? "Select"}
              </Text>
            </View>
            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              contentContainerStyle={{ paddingBottom: 32 }}
              renderItem={({ item }) => (
                <Pressable
                  className="px-4 py-3 flex-row items-center justify-between border-b border-stone-100"
                  onPress={() => {
                    onValueChange(item.value);
                    setVisible(false);
                  }}
                >
                  <Text className="font-sans text-base text-stone-900">
                    {item.label}
                  </Text>
                  {item.value === value && (
                    <Ionicons name="checkmark" size={20} color="#F97316" />
                  )}
                </Pressable>
              )}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
