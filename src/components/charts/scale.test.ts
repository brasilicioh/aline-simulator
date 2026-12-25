import { describe, expect, it } from "vitest";

import { getTicks } from "./scale";

describe("getTicks", () => {
  it("escolhe passos redondos que passam pelos extremos", () => {
    expect(getTicks(0, 10)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(getTicks(-50, 50)).toEqual([-50, -25, 0, 25, 50]);
  });

  it("inclui os extremos quebrados, sem marcas coladas neles", () => {
    // o 6 ficaria em cima do 6,18
    expect(getTicks(0, 6.18)).toEqual([0, 2, 4, 6.18]);
    // já o 60 tem espaço de sobra até o 67,97
    expect(getTicks(0, 67.97)).toEqual([0, 20, 40, 60, 67.97]);
  });

  it("usa menos marcas quando pedimos menos partes", () => {
    expect(getTicks(0, 1000000, 2)).toEqual([0, 500000, 1000000]);
  });

  it("funciona com valores negativos e bem pequenos", () => {
    expect(getTicks(-17.32, 0)).toEqual([-17.32, -15, -10, -5, 0]);
    expect(getTicks(0, 0.5)).toEqual([0, 0.1, 0.2, 0.3, 0.4, 0.5]);
  });

  it("não trava com um intervalo vazio", () => {
    expect(getTicks(5, 5)).toEqual([5]);
  });
});
