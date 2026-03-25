import { View, type ViewProps } from "react-native";

interface ProgressBarProps extends ViewProps {
  progress: number; // 0-1 (can exceed 1 for over-budget)
  color?: string;
  height?: number;
  backgroundColor?: string;
}

export function ProgressBar({
  progress,
  color,
  height = 8,
  backgroundColor = "#E7E5E4",
  ...props
}: ProgressBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 1);
  const percentage = progress * 100;

  // Dynamic color based on progress
  const barColor =
    color ??
    (percentage > 100 ? "#EF4444" : percentage > 80 ? "#F59E0B" : "#F97316");

  return (
    <View
      className="rounded-full overflow-hidden"
      style={{ height, backgroundColor }}
      {...props}
    >
      <View
        className="rounded-full h-full"
        style={{
          width: `${clampedProgress * 100}%`,
          backgroundColor: barColor,
        }}
      />
    </View>
  );
}
