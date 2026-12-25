import { calculateQLHeight, calculateQLSpeed } from "@ql/formulas";

const SEGMENTS = 100;

// instantes igualmente espaçados, de 0 até o tempo que já passou
function buildTimes(elapsedTime: number) {
  if (elapsedTime <= 0) return [0];

  return Array.from(
    { length: SEGMENTS + 1 },
    (_, i) => (elapsedTime * i) / SEGMENTS,
  );
}

const round = (value: number) => Math.round(value * 1000) / 1000;

export function buildQLHeightGraphData(
  initialHeight: number,
  gravity: number,
  elapsedTime: number,
): { time: number; space: number }[] {
  return buildTimes(elapsedTime).map((time) => ({
    time: round(time),
    space: round(calculateQLHeight(initialHeight, gravity, time)),
  }));
}

export function buildQLSpeedGraphData(
  gravity: number,
  elapsedTime: number,
): { time: number; speed: number }[] {
  return buildTimes(elapsedTime).map((time) => ({
    time: round(time),
    speed: round(calculateQLSpeed(gravity, time)),
  }));
}
