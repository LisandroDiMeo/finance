import {
  Modal as RNModal,
  View,
  Text,
  Pressable,
  type ModalProps as RNModalProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface ModalProps extends Omit<RNModalProps, "children"> {
  title?: string;
  children: React.ReactNode;
  onClose: () => void;
}

export function Modal({
  title,
  children,
  onClose,
  visible,
  ...props
}: ModalProps) {
  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      {...props}
    >
      <Pressable className="flex-1 bg-black/50 justify-end" onPress={onClose}>
        <Pressable className="bg-white rounded-t-2xl max-h-[85%]">
          <View className="flex-row items-center justify-between p-4 border-b border-stone-200">
            <Text className="font-sans-semibold text-lg text-stone-900">
              {title ?? ""}
            </Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <Ionicons name="close" size={24} color="#78716C" />
            </Pressable>
          </View>
          <View className="p-4">{children}</View>
        </Pressable>
      </Pressable>
    </RNModal>
  );
}
