import { View, Text, SectionList } from "react-native";
import type { Account, AccountType } from "@/src/types";
import { AccountCard } from "./AccountCard";
import { EmptyState } from "@/src/components/ui/EmptyState";

interface AccountListProps {
  accounts: Account[];
  onAccountPress?: (account: Account) => void;
  onAddPress?: () => void;
}

const SECTION_ORDER: { type: AccountType[]; title: string }[] = [
  {
    type: ["checking", "savings", "cash"],
    title: "Cash & Bank",
  },
  {
    type: ["investment", "crypto"],
    title: "Investments",
  },
  {
    type: ["credit_card"],
    title: "Credit Cards",
  },
];

export function AccountList({
  accounts,
  onAccountPress,
  onAddPress,
}: AccountListProps) {
  if (accounts.length === 0) {
    return (
      <EmptyState
        icon="wallet-outline"
        title="No accounts yet"
        message="Add your first account to start tracking your finances"
        actionLabel="Add Account"
        onAction={onAddPress}
      />
    );
  }

  const sections = SECTION_ORDER.map((section) => ({
    title: section.title,
    data: accounts.filter((a) => section.type.includes(a.type)),
  })).filter((s) => s.data.length > 0);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View className="px-4 mb-2">
          <AccountCard
            account={item}
            onPress={() => onAccountPress?.(item)}
          />
        </View>
      )}
      renderSectionHeader={({ section: { title } }) => (
        <Text className="font-sans-semibold text-sm text-stone-500 uppercase px-4 py-2 mt-2">
          {title}
        </Text>
      )}
      contentContainerStyle={{ paddingBottom: 100 }}
      stickySectionHeadersEnabled={false}
    />
  );
}
