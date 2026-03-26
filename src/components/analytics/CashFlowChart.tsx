import { View, Text } from "react-native";
import Svg, { Path, Line, Circle, Text as SvgText } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "@/src/components/ui/Card";
import { formatCompactCurrency } from "@/src/utils/currency";
import type { CashFlowData } from "@/src/db/repositories/analyticsRepo";

const CHART_HEIGHT = 180;
const CHART_PADDING = { top: 10, right: 10, bottom: 30, left: 50 };

function formatMonth(monthStr: string): string {
  const [, month] = monthStr.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months[parseInt(month, 10) - 1] ?? month;
}

interface CashFlowChartProps {
  data: CashFlowData[];
  width?: number;
}

export function CashFlowChart({ data, width = 340 }: CashFlowChartProps) {
  if (data.length === 0) {
    return (
      <Card className="mx-4 mb-4">
        <Text className="font-sans-semibold text-base text-stone-900 mb-3">
          Cash Flow
        </Text>
        <View className="items-center py-6">
          <Ionicons name="trending-up-outline" size={32} color="#D6D3D1" />
          <Text className="font-sans text-sm text-stone-400 mt-2">
            No data for this period
          </Text>
        </View>
      </Card>
    );
  }

  const plotWidth = width - CHART_PADDING.left - CHART_PADDING.right;
  const plotHeight = CHART_HEIGHT - CHART_PADDING.top - CHART_PADDING.bottom;

  const allNets = data.map((d) => d.net);
  const maxAbs = Math.max(Math.abs(Math.max(...allNets)), Math.abs(Math.min(...allNets)), 1);
  // Scale symmetrically around zero
  const yScale = (val: number) =>
    CHART_PADDING.top + plotHeight / 2 - (val / maxAbs) * (plotHeight / 2);
  const zeroY = yScale(0);

  const points = data.map((d, i) => ({
    x: CHART_PADDING.left + (i / Math.max(data.length - 1, 1)) * plotWidth,
    y: yScale(d.net),
  }));

  // Line path
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  // Area path (fill to zero line)
  const areaPath = [
    ...points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`),
    `L ${points[points.length - 1].x} ${zeroY}`,
    `L ${points[0].x} ${zeroY}`,
    "Z",
  ].join(" ");

  // Grid lines at -maxAbs, 0, +maxAbs
  const gridValues = [-maxAbs, -maxAbs / 2, 0, maxAbs / 2, maxAbs];

  return (
    <Card className="mx-4 mb-4">
      <Text className="font-sans-semibold text-base text-stone-900 mb-3">
        Cash Flow
      </Text>

      <Svg width={width} height={CHART_HEIGHT}>
        {/* Grid lines */}
        {gridValues.map((val, i) => (
          <Line
            key={i}
            x1={CHART_PADDING.left}
            y1={yScale(val)}
            x2={width - CHART_PADDING.right}
            y2={yScale(val)}
            stroke={val === 0 ? "#A8A29E" : "#E7E5E4"}
            strokeWidth={val === 0 ? 1.5 : 1}
          />
        ))}

        {/* Y-axis labels */}
        {[maxAbs, 0, -maxAbs].map((val, i) => (
          <SvgText
            key={i}
            x={CHART_PADDING.left - 4}
            y={yScale(val) + 4}
            textAnchor="end"
            fontSize={9}
            fill="#78716C"
            fontFamily="MPLUS1_400Regular"
          >
            {formatCompactCurrency(val)}
          </SvgText>
        ))}

        {/* Area fill */}
        <Path d={areaPath} fill="#F9731620" />

        {/* Line */}
        <Path d={linePath} stroke="#F97316" strokeWidth={2.5} fill="none" />

        {/* Dots */}
        {points.map((p, i) => (
          <Circle key={i} cx={p.x} cy={p.y} r={4} fill="#F97316" stroke="white" strokeWidth={2} />
        ))}

        {/* X-axis labels */}
        {data.map((d, i) => (
          <SvgText
            key={i}
            x={points[i].x}
            y={CHART_HEIGHT - 6}
            textAnchor="middle"
            fontSize={10}
            fill="#78716C"
            fontFamily="MPLUS1_400Regular"
          >
            {formatMonth(d.month)}
          </SvgText>
        ))}
      </Svg>
    </Card>
  );
}
