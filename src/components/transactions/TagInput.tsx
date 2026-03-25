import { View, Text, TextInput, Pressable } from "react-native";
import { useState } from "react";
import { Ionicons } from "@expo/vector-icons";

interface TagInputProps {
  tags: string[];
  onTagsChange: (tags: string[]) => void;
}

export function TagInput({ tags, onTagsChange }: TagInputProps) {
  const [input, setInput] = useState("");

  const addTag = () => {
    const trimmed = input.trim();
    if (trimmed && !tags.includes(trimmed)) {
      onTagsChange([...tags, trimmed]);
    }
    setInput("");
  };

  const removeTag = (tag: string) => {
    onTagsChange(tags.filter((t) => t !== tag));
  };

  return (
    <View className="mb-3">
      <Text className="font-sans-medium text-sm text-stone-700 mb-1">Tags</Text>
      <View className="flex-row flex-wrap gap-1.5 mb-2">
        {tags.map((tag) => (
          <View
            key={tag}
            className="flex-row items-center bg-primary/10 rounded-full px-2.5 py-1"
          >
            <Text className="font-sans text-sm text-primary mr-1">{tag}</Text>
            <Pressable onPress={() => removeTag(tag)} hitSlop={4}>
              <Ionicons name="close-circle" size={14} color="#F97316" />
            </Pressable>
          </View>
        ))}
      </View>
      <TextInput
        className="bg-white border border-stone-300 rounded-lg px-3 py-2 font-sans text-base text-stone-900"
        placeholder="Add tag..."
        placeholderTextColor="#9CA3AF"
        value={input}
        onChangeText={setInput}
        onSubmitEditing={addTag}
        returnKeyType="done"
      />
    </View>
  );
}
