import { describe, expect, it } from "vitest";

import {
  getDistanceTravelled,
  getDragFrame,
  getFacing,
  getRunFrame,
} from "./motion";

describe("getDistanceTravelled", () => {
  it("é v·t no MRU, em qualquer sentido", () => {
    expect(getDistanceTravelled(5, 0, 2)).toBe(10);
    expect(getDistanceTravelled(-5, 0, 2)).toBe(10);
  });

  it("soma a ida e a volta quando o movimento inverte", () => {
    // v0 = 10, a = -10: para em 5 m (t = 1) e volta 5 m (t = 2)
    expect(getDistanceTravelled(10, -10, 2)).toBeCloseTo(10);
  });
});

describe("getFacing", () => {
  it("acompanha o sentido da velocidade", () => {
    expect(getFacing(10, 0, 1)).toBe("right");
    expect(getFacing(-10, 0, 1)).toBe("left");
    expect(getFacing(10, -10, 2)).toBe("left");
  });

  it("usa a aceleração quando parte do repouso", () => {
    expect(getFacing(0, -2, 0)).toBe("left");
    expect(getFacing(0, 2, 0)).toBe("right");
  });
});

describe("getRunFrame", () => {
  it("fica sempre entre 0 e 7", () => {
    for (let time = 0; time < 5; time += 0.1) {
      const frame = getRunFrame(100, -10, time);
      expect(frame).toBeGreaterThanOrEqual(0);
      expect(frame).toBeLessThan(8);
    }
  });
});

describe("getDragFrame", () => {
  it("avança um quadro a cada 1% da pista e recomeça no oitavo", () => {
    expect(getDragFrame(0, 100)).toBe(0);
    expect(getDragFrame(3, 100)).toBe(3);
    expect(getDragFrame(8, 100)).toBe(0);
    expect(getDragFrame(-3, 100)).toBe(3);
  });
});
