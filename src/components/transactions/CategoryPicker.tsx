import { View, Text, Pressable, TextInput, FlatList } from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { Modal } from "@/src/components/ui/Modal";
import type { Category, CategoryType } from "@/src/types";

interface CategoryPickerProps {
  categories: Category[];
  selectedId?: string;
  onSelect: (category: Category) => void;
  visible: boolean;
  onClose: () => void;
  filterType?: CategoryType;
}

export function CategoryPicker({
  categories,
  selectedId,
  onSelect,
  visible,
  onClose,
  filterType,
}: CategoryPickerProps) {
  const [search, setSearch] = useState("");

  const filtered = categories.filter((c) => {
    const matchesType = !filterType || c.type === filterType;
    const matchesSearch =
      !search || c.name.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <Modal visible={visible} onClose={onClose} title="Select Category">
      <TextInput
        className="bg-stone-100 rounded-lg px-3 py-2 font-sans text-base mb-3"
        placeholder="Search categories..."
        placeholderTextColor="#9CA3AF"
        value={search}
        onChangeText={setSearch}
        autoCorrect={false}
      />
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={3}
        style={{ maxHeight: 400 }}
        renderItem={({ item }) => (
          <Pressable
            className={`flex-1 items-center p-3 m-1 rounded-xl ${
              item.id === selectedId ? "bg-primary/10" : ""
            }`}
            onPress={() => {
              onSelect(item);
              onClose();
            }}
          >
            <View
              className="w-10 h-10 rounded-full items-center justify-center mb-1"
              style={{ backgroundColor: item.color ?? "#E7E5E4" }}
            >
              <Ionicons
                name={
                  (item.icon as keyof typeof Ionicons.glyphMap) ??
                  "ellipsis-horizontal"
                }
                size={18}
                color="#fff"
              />
            </View>
            <Text
              className="font-sans text-xs text-stone-700 text-center"
              numberOfLines={2}
            >
              {item.name}
            </Text>
          </Pressable>
        )}
      />
    </Modal>
  );
}
