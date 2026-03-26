import {
  Modal as RNModal,
  View,
  Text,
  Pressable,
  type ModalProps as RNModalProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { DefaultTheme, useTheme, ThemeProvider } from "@react-navigation/native";

interface ModalProps extends Omit<RNModalProps, "children"> {
  title?: string;
  children: React.ReactNode;
  onClose: () => void;
}

function ModalContent({
  title,
  children,
  onClose,
}: {
  title?: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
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
        <View className="p-4 pb-12">{children}</View>
      </Pressable>
    </Pressable>
  );
}

export function Modal({
  title,
  children,
  onClose,
  visible,
  ...props
}: ModalProps) {
  // Capture the current navigation theme before entering the RN Modal tree.
  // RN Modal renders in a separate native view hierarchy that loses the
  // NavigationContainer context. NativeWind's className resolution depends on
  // this context, so we re-provide it via an independent NavigationContainer.
  let theme = DefaultTheme;
  try {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    theme = useTheme();
  } catch {
    // Fallback for test environments without NavigationContainer
  }

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      {...props}
    >
      <ThemeProvider value={theme}>
        <ModalContent title={title} onClose={onClose}>
          {children}
        </ModalContent>
      </ThemeProvider>
    </RNModal>
  );
}
