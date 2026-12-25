import { describe, expect, it } from "vitest";

import { BODIES } from "@ql/bodies";
import {
  calculateQLDuration,
  calculateQLHeight,
  calculateQLSpeed,
} from "@ql/formulas";
import { buildQLHeightGraphData, buildQLSpeedGraphData } from "@ql/graph";
import { fitScene, verifyFall } from "@ql/scene";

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

describe("fitScene", () => {
  it("não mexe na cena enquanto a queda aparece bem", () => {
    expect(fitScene(100, 80)).toBe(100);
    expect(fitScene(100, 25)).toBe(100);
  });

  it("cresce quando Aline passa do topo", () => {
    expect(fitScene(100, 101)).toBe(200);
    expect(fitScene(100, 1500)).toBe(2000);
  });

  it("se aproxima do chão quando Aline fica baixa demais", () => {
    expect(fitScene(100, 12)).toBe(20);
    expect(fitScene(100, 1)).toBe(1);
  });

  it("ignora alturas inválidas", () => {
    expect(fitScene(100, 0)).toBe(100);
    expect(fitScene(100, -5)).toBe(100);
  });
});

describe("verifyFall", () => {
  it("só reclama de altura ou gravidade sem sentido", () => {
    expect(verifyFall(80, 9.8)).toBe("");
    expect(verifyFall(123456, 0.001)).toBe("");
    expect(verifyFall(0, 9.8)).toContain("altura");
    expect(verifyFall(-3, 9.8)).toContain("altura");
    expect(verifyFall(80, 0)).toContain("gravidade");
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
