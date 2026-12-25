import { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { getTicks } from "@charts/scale";
import { formatNumber, formatTick } from "@utils/format";

type Props<Key extends string> = {
  title: string; // função mostrada acima do gráfico, ex.: "S(t) = 10 + 5t"
  data: ({ time: number } & Record<Key, number>)[];
  dataKey: Key;
  label: string;
  unit: string;
  maxTime: number;
  min: number;
  max: number;
};

type DotProps = { index: number; cx?: number; cy?: number };

// ficam fora do componente para não serem recriados a cada quadro da animação:
// o Recharts só redesenha os eixos quando as opções deles mudam
const SIZE = { width: 320, height: 240 };
const MARGIN = { top: 12, right: 20, bottom: 20, left: 4 };
const TICK = { fill: "#fff", fontSize: 12 };
const TIME_LABEL = {
  value: "Tempo (s)",
  position: "insideBottom",
  offset: -12,
  fill: "#fff",
  fontSize: 14,
} as const;
const TOOLTIP_STYLE = {
  backgroundColor: "#18181b",
  border: "1px solid #444",
  borderRadius: 8,
};
const TOOLTIP_LABEL_STYLE = { color: "#fff" };
const TOOLTIP_ITEM_STYLE = { color: "#60a5fa" };

// base dos gráficos em função do tempo (posição, altura e velocidade)
export function TimeChart<Key extends string>({
  title,
  data,
  dataKey,
  label,
  unit,
  maxTime,
  min,
  max,
}: Props<Key>) {
  const timeAxis = useMemo(
    () => ({
      domain: [0, maxTime],
      // lado a lado, os números precisam de mais espaço que empilhados
      ticks: getTicks(0, maxTime, maxTime < 1000 ? 5 : 2, 0.75),
    }),
    [maxTime],
  );

  const valueAxis = useMemo(() => {
    const ticks = getTicks(min, max);
    const longestTick = Math.max(
      ...ticks.map((tick) => formatTick(tick).length),
    );

    return {
      domain: [min, max],
      ticks,
      // números compridos pedem um eixo mais largo, para não cobrir o nome dele
      width: Math.max(68, 28 + 6.5 * longestTick),
      label: {
        value: `${label} (${unit})`,
        angle: -90,
        position: "insideLeft",
        offset: 8,
        style: { textAnchor: "middle" },
        fill: "#fff",
        fontSize: 14,
      } as const,
    };
  }, [min, max, label, unit]);

  return (
    <div className="flex h-72 w-full flex-col lg:h-full">
      <p className="pt-2 text-center text-sm font-semibold">{title}</p>

      <div className="min-h-0 flex-1">
        <ResponsiveContainer width="100%" height="100%" initialDimension={SIZE}>
          <LineChart data={data} margin={MARGIN}>
            <CartesianGrid stroke="#555" strokeDasharray="3 5" opacity={0.4} />
            <XAxis
              stroke="#fff"
              tick={TICK}
              dataKey="time"
              type="number"
              domain={timeAxis.domain}
              ticks={timeAxis.ticks}
              interval={0}
              tickFormatter={formatTick}
              label={TIME_LABEL}
            />
            <YAxis
              stroke="#fff"
              tick={TICK}
              width={valueAxis.width}
              type="number"
              domain={valueAxis.domain}
              ticks={valueAxis.ticks}
              interval={0}
              tickFormatter={formatTick}
              label={valueAxis.label}
            />
            {min < 0 && max > 0 && (
              <ReferenceLine y={0} stroke="#fff" strokeOpacity={0.4} />
            )}
            <Tooltip
              separator=": "
              formatter={(value) => [
                `${formatNumber(Number(value), 3)} ${unit}`,
                label,
              ]}
              labelFormatter={(time) =>
                `Tempo: ${formatNumber(Number(time), 3)} s`
              }
              contentStyle={TOOLTIP_STYLE}
              labelStyle={TOOLTIP_LABEL_STYLE}
              itemStyle={TOOLTIP_ITEM_STYLE}
            />
            <Line
              type="linear"
              dataKey={dataKey}
              stroke="#3b82f6"
              strokeWidth={3}
              // só o último ponto aparece: é o instante atual
              dot={({ index, cx, cy }: DotProps) =>
                index === data.length - 1 && (
                  <circle
                    key="now"
                    cx={cx}
                    cy={cy}
                    r={5}
                    fill="#3b82f6"
                    stroke="#fff"
                    strokeWidth={2}
                  />
                )
              }
              activeDot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
