import { memo } from "react";

import { TimeChart } from "@charts/TimeChart";

type Props = {
  title: string;
  data: {
    time: number;
    space: number;
  }[];
  maxTime: number;
  minDistance: number;
  maxDistance: number;
  label?: string;
};

// memo: durante a animação, só redesenha quando os dados mudam
export const PositionTimeChart = memo(function PositionTimeChart({
  title,
  data,
  maxTime,
  minDistance,
  maxDistance,
  label = "Posição",
}: Props) {
  return (
    <TimeChart
      title={title}
      data={data}
      dataKey="space"
      label={label}
      unit="m"
      maxTime={maxTime}
      min={minDistance}
      max={maxDistance}
    />
  );
});
