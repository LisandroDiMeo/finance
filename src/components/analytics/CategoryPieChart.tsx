import { View, Text } from "react-native";
import Svg, { Path, Circle } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/src/components/ui/Card";
import { formatCurrency } from "@/src/utils/currency";
import type { CategorySpending } from "@/src/db/repositories/analyticsRepo";

const CHART_SIZE = 200;
const RADIUS = 80;
const INNER_RADIUS = 52;
const CENTER = CHART_SIZE / 2;

const FALLBACK_COLORS = [
  "#F97316", "#3B82F6", "#22C55E", "#EF4444", "#A855F7",
  "#EC4899", "#14B8A6", "#F59E0B", "#6366F1", "#78716C",
];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(startAngle: number, endAngle: number, outerR: number, innerR: number): string {
  const sweep = endAngle - startAngle;
  const largeArc = sweep > 180 ? 1 : 0;

  const outerStart = polarToCartesian(CENTER, CENTER, outerR, startAngle);
  const outerEnd = polarToCartesian(CENTER, CENTER, outerR, endAngle);
  const innerStart = polarToCartesian(CENTER, CENTER, innerR, endAngle);
  const innerEnd = polarToCartesian(CENTER, CENTER, innerR, startAngle);

  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerStart.x} ${innerStart.y}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${innerEnd.x} ${innerEnd.y}`,
    "Z",
  ].join(" ");
}

interface CategoryPieChartProps {
  data: CategorySpending[];
}

export function CategoryPieChart({ data }: CategoryPieChartProps) {
  const total = data.reduce((sum, d) => sum + d.total, 0);

  if (data.length === 0 || total === 0) {
    return (
      <Card className="mx-4 mb-4">
        <Text className="font-sans-semibold text-base text-stone-900 mb-3">
          Spending by Category
        </Text>
        <View className="items-center py-6">
          <Ionicons name="pie-chart-outline" size={32} color="#D6D3D1" />
          <Text className="font-sans text-sm text-stone-400 mt-2">
            No expense data for this period
          </Text>
        </View>
      </Card>
    );
  }

  // Group small slices into "Other" (max 7 + other)
  const MAX_SLICES = 7;
  let displayData: (CategorySpending & { displayColor: string })[];
  if (data.length <= MAX_SLICES + 1) {
    displayData = data.map((d, i) => ({
      ...d,
      displayColor: d.category_color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length],
    }));
  } else {
    const top = data.slice(0, MAX_SLICES);
    const rest = data.slice(MAX_SLICES);
    const otherTotal = rest.reduce((sum, d) => sum + d.total, 0);
    const otherCount = rest.reduce((sum, d) => sum + d.count, 0);
    displayData = [
      ...top.map((d, i) => ({
        ...d,
        displayColor: d.category_color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length],
      })),
      {
        category_id: "__other__",
        category_name: "Other",
        category_icon: "ellipsis-horizontal",
        category_color: "#78716C",
        total: otherTotal,
        count: otherCount,
        percentage: (otherTotal / total) * 100,
        displayColor: "#78716C",
      },
    ];
  }

  // Build arcs
  let currentAngle = 0;
  const arcs = displayData.map((d) => {
    const sweep = (d.total / total) * 360;
    // Avoid full 360 degree arc rendering issues
    const clampedSweep = Math.min(sweep, 359.99);
    const start = currentAngle;
    const end = currentAngle + clampedSweep;
    currentAngle += sweep;
    return { ...d, start, end };
  });

  return (
    <Card className="mx-4 mb-4">
      <Text className="font-sans-semibold text-base text-stone-900 mb-3">
        Spending by Category
      </Text>

      {/* Donut chart */}
      <View className="items-center mb-4">
        <Svg width={CHART_SIZE} height={CHART_SIZE}>
          {arcs.length === 1 ? (
            <>
              <Circle cx={CENTER} cy={CENTER} r={RADIUS} fill={arcs[0].displayColor} />
              <Circle cx={CENTER} cy={CENTER} r={INNER_RADIUS} fill="white" />
            </>
          ) : (
            arcs.map((arc, i) => (
              <Path
                key={i}
                d={arcPath(arc.start, arc.end, RADIUS, INNER_RADIUS)}
                fill={arc.displayColor}
              />
            ))
          )}
        </Svg>
        {/* Center total */}
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <Text className="font-sans text-xs text-stone-500">Total</Text>
          <Text className="font-sans-bold text-lg text-stone-900">
            {formatCurrency(total)}
          </Text>
        </View>
      </View>

      {/* Legend */}
      <View style={{ gap: 8 }}>
        {displayData.map((d) => (
          <View key={d.category_id} className="flex-row items-center">
            <View
              className="w-3 h-3 rounded-full mr-2"
              style={{ backgroundColor: d.displayColor }}
            />
            <Text className="font-sans text-sm text-stone-700 flex-1" numberOfLines={1}>
              {d.category_name}
            </Text>
            <Text className="font-sans-medium text-sm text-stone-900 mr-3">
              {formatCurrency(d.total)}
            </Text>
            <Text className="font-sans text-xs text-stone-500 w-10 text-right">
              {d.percentage.toFixed(0)}%
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
