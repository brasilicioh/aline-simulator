import { describe, expect, it } from "vitest";

import { calculateAnimationPosition } from "@mru/animate";
import { calculateMRUDuration, calculateMRUPosition } from "@mru/formulas";
import { buildMRUGraphData } from "@mru/graph";

describe("calculateMRUDuration", () => {
  it("é ΔS / |v|, em qualquer sentido", () => {
    expect(calculateMRUDuration(5, 10)).toBe(2);
    expect(calculateMRUDuration(-5, 10)).toBe(2);
  });
});

describe("calculateMRUPosition", () => {
  it("segue S = S0 + v·t", () => {
    expect(calculateMRUPosition(2, 50, 5, 3)).toBe(17);
    expect(calculateMRUPosition(2, -50, -5, 3)).toBe(-13);
  });

  it("não passa do destino", () => {
    expect(calculateMRUPosition(0, 10, 5, 100)).toBe(10);
    expect(calculateMRUPosition(0, -10, -5, 100)).toBe(-10);
  });

  it("coincide com a posição usada na animação", () => {
    // de 20 m até -50 m a -10 m/s: 7 s de duração
    const duration = calculateMRUDuration(-10, 70);
    for (const progress of [0, 0.25, 0.5, 1]) {
      expect(calculateAnimationPosition(20, -50, progress)).toBeCloseTo(
        calculateMRUPosition(20, -50, -10, progress * duration),
      );
    }
  });
});

describe("buildMRUGraphData", () => {
  it("começa só com a posição inicial", () => {
    expect(buildMRUGraphData(5, 2, 10, 0)).toEqual([{ time: 0, space: 2 }]);
  });

  it("vai da posição inicial até a posição no tempo atual", () => {
    const data = buildMRUGraphData(5, 0, 10, 2);
    expect(data[0]).toEqual({ time: 0, space: 0 });
    expect(data.at(-1)).toEqual({ time: 2, space: 10 });
  });
});
