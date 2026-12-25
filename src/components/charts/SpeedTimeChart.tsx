import { memo } from "react";

import { TimeChart } from "@charts/TimeChart";

type Props = {
  title: string;
  data: {
    time: number;
    speed: number;
  }[];
  maxTime: number;
  minSpeed: number;
  maxSpeed: number;
};

// memo: durante a animação, só redesenha quando os dados mudam
export const SpeedTimeChart = memo(function SpeedTimeChart({
  title,
  data,
  maxTime,
  minSpeed,
  maxSpeed,
}: Props) {
  return (
    <TimeChart
      title={title}
      data={data}
      dataKey="speed"
      label="Velocidade"
      unit="m/s"
      maxTime={maxTime}
      min={minSpeed}
      max={maxSpeed}
    />
  );
});
