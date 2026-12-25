import { describe, expect, it } from "vitest";

import { BODIES, CUSTOM } from "@ql/bodies";
import {
  calculateQLDuration,
  calculateQLHeight,
  calculateQLSpeed,
} from "@ql/formulas";
import { buildQLHeightGraphData, buildQLSpeedGraphData } from "@ql/graph";
import { fitScene, getExitHeight, getFinalHeight, verifyFall } from "@ql/scene";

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

// com g = -10 m/s², Aline parte de 80 m e sobe os 20 m que faltam até o topo
describe("gravidade negativa", () => {
  it("faz Aline subir, cada vez mais rápido", () => {
    expect(calculateQLHeight(80, -10, 1)).toBe(85);
    expect(calculateQLHeight(80, -10, 2)).toBe(100);
    expect(calculateQLSpeed(-10, 2)).toBe(-20);
  });

  it("os números param no topo da cena, e na queda, no chão", () => {
    expect(getFinalHeight(-10, 100)).toBe(100);
    expect(getFinalHeight(10, 100)).toBe(0);
  });

  it("passando do topo, Aline continua na mesma conta até sair da tela", () => {
    expect(calculateQLHeight(80, -10, 3)).toBe(125);

    const exitDuration = calculateQLDuration(80, -10, getExitHeight(100));
    expect(exitDuration).toBeGreaterThan(calculateQLDuration(80, -10, 100));
    expect(calculateQLHeight(80, -10, exitDuration)).toBeCloseTo(300);
  });

  it("subir 20 m leva o mesmo tempo que cair 20 m", () => {
    expect(calculateQLDuration(80, -10, 100)).toBe(2);
    expect(calculateQLDuration(20, 10)).toBe(2);
  });
});

describe("lugares", () => {
  it("têm gravidade positiva e não se repetem", () => {
    const ids = [...BODIES.map(({ id }) => id), CUSTOM.id];

    for (const { gravity } of BODIES) expect(gravity).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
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

describe("fitScene na queda", () => {
  it("não mexe na cena enquanto a queda aparece bem", () => {
    expect(fitScene(100, 80, 10)).toBe(100);
    expect(fitScene(100, 25, 10)).toBe(100);
  });

  it("cresce quando Aline passa do topo", () => {
    expect(fitScene(100, 101, 10)).toBe(200);
    expect(fitScene(100, 1500, 10)).toBe(2000);
  });

  it("se aproxima do chão quando Aline fica baixa demais", () => {
    expect(fitScene(100, 12, 10)).toBe(20);
    expect(fitScene(100, 1, 10)).toBe(1);
  });

  it("ignora alturas inválidas", () => {
    expect(fitScene(100, 0, 10)).toBe(100);
    expect(fitScene(100, -5, 10)).toBe(100);
  });
});

describe("fitScene na subida", () => {
  it("nunca fica menor que os 100 m iniciais", () => {
    expect(fitScene(100, 12, -10)).toBe(100);
    expect(fitScene(100, 0, -10)).toBe(100);
    expect(fitScene(20, 20, -10)).toBe(100);
  });

  it("quando cresce, deixa espaço acima de Aline", () => {
    expect(fitScene(100, 150, -10)).toBe(200);
    expect(fitScene(100, 200, -10)).toBe(500);
  });

  it("não cresce só porque Aline está no topo", () => {
    expect(fitScene(100, 100, -10)).toBe(100);
  });
});

describe("verifyFall", () => {
  it("aceita queda e subida", () => {
    expect(verifyFall(80, 9.8, 100)).toBe("");
    expect(verifyFall(80, -9.8, 100)).toBe("");
    expect(verifyFall(123456, 0.001, 200000)).toBe("");
  });

  it("sem gravidade, Aline fica parada", () => {
    expect(verifyFall(80, 0, 100)).toContain("gravidade");
  });

  it("Aline não cai se já está no chão, mas pode subir dele", () => {
    expect(verifyFall(0, 9.8, 100)).toContain("no chão");
    expect(verifyFall(0, -9.8, 100)).toBe("");
  });

  it("Aline não sobe se já está no topo, mas pode cair dele", () => {
    expect(verifyFall(100, -9.8, 100)).toContain("altura máxima");
    expect(verifyFall(100, 9.8, 100)).toBe("");
  });

  it("não existe altura abaixo do chão", () => {
    expect(verifyFall(-3, 9.8, 100)).toContain("negativa");
    expect(verifyFall(-3, -9.8, 100)).toContain("negativa");
  });
});

describe("dados dos gráficos", () => {
  it("antes de começar, só existe o ponto inicial", () => {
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

  it("com gravidade negativa, vão até o topo", () => {
    expect(buildQLHeightGraphData(80, -10, 2).at(-1)).toEqual({
      time: 2,
      space: 100,
    });
    expect(buildQLSpeedGraphData(-10, 2).at(-1)).toEqual({
      time: 2,
      speed: -20,
    });
  });
});
