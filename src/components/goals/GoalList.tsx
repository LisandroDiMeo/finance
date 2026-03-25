import { View, FlatList } from "react-native";
import { GoalCard } from "./GoalCard";
import { EmptyState } from "@/src/components/ui/EmptyState";
import type { Goal } from "@/src/types";

interface GoalListProps {
  goals: Goal[];
  onGoalPress?: (goal: Goal) => void;
  onAddPress?: () => void;
}

export function GoalList({ goals, onGoalPress, onAddPress }: GoalListProps) {
  if (goals.length === 0) {
    return (
      <EmptyState
        icon="flag-outline"
        title="No goals yet"
        message="Create your first savings goal to start tracking progress"
        actionLabel="Add Goal"
        onAction={onAddPress}
      />
    );
  }

  return (
    <FlatList
      data={goals}
      numColumns={2}
      keyExtractor={(item) => item.id}
      columnWrapperStyle={{ gap: 12 }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 100 }}
      renderItem={({ item, index }) => (
        <View
          style={
            goals.length % 2 === 1 && index === goals.length - 1
              ? { flex: 1, maxWidth: "49%" }
              : { flex: 1 }
          }
        >
          <GoalCard goal={item} onPress={() => onGoalPress?.(item)} />
        </View>
      )}
    />
  );
}
