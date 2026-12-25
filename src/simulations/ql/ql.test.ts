import { describe, expect, it } from "vitest";

import { BODIES } from "@ql/bodies";
import {
  calculateQLDuration,
  calculateQLHeight,
  calculateQLSpeed,
} from "@ql/formulas";
import { buildQLHeightGraphData, buildQLSpeedGraphData } from "@ql/graph";

// exemplo com contas fáceis: 80 m de altura e g = 10 m/s²
describe("fórmulas da queda livre", () => {
  it("altura: h = h0 - g·t²/2", () => {
    expect(calculateQLHeight(80, 10, 0)).toBe(80);
    expect(calculateQLHeight(80, 10, 1)).toBe(75);
    expect(calculateQLHeight(80, 10, 2)).toBe(60);
  });

  it("a altura nunca passa do chão", () => {
    expect(calculateQLHeight(80, 10, 100)).toBe(0);
  });

  it("velocidade: v = g·t", () => {
    expect(calculateQLSpeed(10, 3)).toBe(30);
  });

  it("tempo de queda: t = √(2h/g)", () => {
    expect(calculateQLDuration(80, 10)).toBe(4);
  });

  it("no fim da queda, a altura é 0 e v = √(2gh)", () => {
    const duration = calculateQLDuration(80, 10);
    expect(calculateQLHeight(80, 10, duration)).toBeCloseTo(0);
    expect(calculateQLSpeed(10, duration)).toBeCloseTo(Math.sqrt(2 * 10 * 80));
  });
});

describe("astros", () => {
  it("têm gravidade positiva e não se repetem", () => {
    for (const { gravity } of BODIES) expect(gravity).toBeGreaterThan(0);
    expect(new Set(BODIES.map(({ id }) => id)).size).toBe(BODIES.length);
  });

  it("quanto maior a gravidade, mais rápida a queda", () => {
    const fallTime = (id: string) =>
      calculateQLDuration(
        100,
        BODIES.find((body) => body.id === id)?.gravity ?? 0,
      );

    expect(fallTime("moon")).toBeGreaterThan(fallTime("earth"));
    expect(fallTime("earth")).toBeGreaterThan(fallTime("jupiter"));
    expect(fallTime("jupiter")).toBeGreaterThan(fallTime("sun"));
  });
});

describe("dados dos gráficos", () => {
  it("antes de cair, só existe o ponto inicial", () => {
    expect(buildQLHeightGraphData(80, 10, 0)).toEqual([{ time: 0, space: 80 }]);
    expect(buildQLSpeedGraphData(10, 0)).toEqual([{ time: 0, speed: 0 }]);
  });

  it("vão do alto até o chão", () => {
    expect(buildQLHeightGraphData(80, 10, 4).at(-1)).toEqual({
      time: 4,
      space: 0,
    });
    expect(buildQLSpeedGraphData(10, 4).at(-1)).toEqual({ time: 4, speed: 40 });
  });
});
