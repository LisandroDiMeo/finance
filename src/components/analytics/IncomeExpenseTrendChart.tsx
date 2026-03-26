import { View, Text } from "react-native";
import Svg, { Rect, Line, Text as SvgText } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/src/components/ui/Card";
import { formatCompactCurrency } from "@/src/utils/currency";
import type { IncomeExpenseTrend } from "@/src/db/repositories/analyticsRepo";

const CHART_HEIGHT = 180;
const CHART_PADDING = { top: 10, right: 10, bottom: 30, left: 50 };
const BAR_GAP = 2;

function formatMonth(monthStr: string): string {
  const [, month] = monthStr.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[parseInt(month, 10) - 1] ?? month;
}

interface IncomeExpenseTrendChartProps {
  data: IncomeExpenseTrend[];
  width?: number;
}

export function IncomeExpenseTrendChart({ data, width = 340 }: IncomeExpenseTrendChartProps) {
  if (data.length === 0) {
    return (
      <Card className="mx-4 mb-4">
        <Text className="font-sans-semibold text-base text-stone-900 mb-3">
          Income vs Expenses
        </Text>
        <View className="items-center py-6">
          <Ionicons name="bar-chart-outline" size={32} color="#D6D3D1" />
          <Text className="font-sans text-sm text-stone-400 mt-2">
            No data for this period
          </Text>
        </View>
      </Card>
    );
  }

  const plotWidth = width - CHART_PADDING.left - CHART_PADDING.right;
  const plotHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;
  const maxValue = Math.max(...data.flatMap((d) => [d.income, d.expense]), 1);

  const groupWidth = plotWidth / data.length;
  const barWidth = Math.max(8, (groupWidth - BAR_GAP * 3) / 2);

  // Y-axis grid: 4 lines
  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((pct) => ({
    y: CHART_PADDING.top + plotHeight * (1 - pct),
    label: formatCompactCurrency(maxValue * pct),
  }));

  return (
    <Card className="mx-4 mb-4">
      <Text className="font-sans-semibold text-base text-stone-900 mb-3">
        Income vs Expenses
      </Text>

      <Svg width={width} height={CHART_HEIGHT}>
        {/* Grid lines */}
        {gridLines.map((gl, i) => (
          <Line
            key={i}
            x1={CHART_PADDING.left}
            y1={gl.y}
            x2={width - CHART_PADDING.right}
            y2={gl.y}
            stroke="#E7E5E4"
            strokeWidth={1}
          />
        ))}

        {/* Y-axis labels */}
        {gridLines.filter((_, i) => i % 2 === 0).map((gl, i) => (
          <SvgText
            key={i}
            x={CHART_PADDING.left - 4}
            y={gl.y + 4}
            textAnchor="end"
            fontSize={9}
            fill="#78716C"
            fontFamily="MPLUS1_400Regular"
          >
            {gl.label}
          </SvgText>
        ))}

        {/* Bars */}
        {data.map((d, i) => {
          const groupX = CHART_PADDING.left + i * groupWidth;
          const centerX = groupX + groupWidth / 2;
          const incomeH = (d.income / maxValue) * plotHeight;
          const expenseH = (d.expense / maxValue) * plotHeight;

          return (
            <View key={i}>
              {/* Income bar (green) */}
              <Rect
                x={centerX - barWidth - BAR_GAP / 2}
                y={CHART_PADDING.top + plotHeight - incomeH}
                width={barWidth}
                height={Math.max(incomeH, 0)}
                rx={3}
                fill="#22C55E"
              />
              {/* Expense bar (red) */}
              <Rect
                x={centerX + BAR_GAP / 2}
                y={CHART_PADDING.top + plotHeight - expenseH}
                width={barWidth}
                height={Math.max(expenseH, 0)}
                rx={3}
                fill="#EF4444"
              />
              {/* Month label */}
              <SvgText
                x={centerX}
                y={CHART_HEIGHT - 6}
                textAnchor="middle"
                fontSize={10}
                fill="#78716C"
                fontFamily="MPLUS1_400Regular"
              >
                {formatMonth(d.month)}
              </SvgText>
            </View>
          );
        })}
      </Svg>

      {/* Legend */}
      <View className="flex-row justify-center mt-2" style={{ gap: 16 }}>
        <View className="flex-row items-center">
          <View className="w-3 h-3 rounded-sm bg-success mr-1.5" />
          <Text className="font-sans text-xs text-stone-500">Income</Text>
        </View>
        <View className="flex-row items-center">
          <View className="w-3 h-3 rounded-sm bg-danger mr-1.5" />
          <Text className="font-sans text-xs text-stone-500">Expenses</Text>
        </View>
      </View>
    </Card>
  );
}
