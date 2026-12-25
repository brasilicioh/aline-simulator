import { describe, expect, it } from "vitest";

import {
  calculateMUVDuration,
  calculateMUVPosition,
  calculateMUVSpeed,
} from "@muv/formulas";
import { buildMUVGraphData, buildMUVVelocityGraphData } from "@muv/graph";

// pista usada nos testes: de -50 m até 50 m
const track = { startPosition: -50, finalPosition: 50 };

describe("funções horárias", () => {
  it("posição: S = S0 + v0·t + a·t²/2", () => {
    expect(calculateMUVPosition(10, 5, 2, 3)).toBe(34); // 10 + 15 + 9
  });

  it("velocidade: V = v0 + a·t", () => {
    expect(calculateMUVSpeed(5, 2, 3)).toBe(11);
    expect(calculateMUVSpeed(5, -2, 3)).toBe(-1);
  });

  it("concordam com Torricelli: V² = v0² + 2·a·ΔS", () => {
    const displacement = calculateMUVPosition(0, 5, 2, 3);
    const finalSpeed = calculateMUVSpeed(5, 2, 3);
    expect(finalSpeed ** 2).toBeCloseTo(5 ** 2 + 2 * 2 * displacement);
  });
});

describe("calculateMUVDuration", () => {
  it("sem aceleração, é igual ao MRU", () => {
    expect(
      calculateMUVDuration({
        ...track,
        initialPosition: 0,
        initialSpeed: 10,
        acceleration: 0,
      }),
    ).toEqual({ duration: 5, targetPosition: 50 });
  });

  it("parte do repouso para o lado da aceleração", () => {
    // 50 = 4·t²/2, logo t = 5
    const rest = { ...track, initialPosition: 0, initialSpeed: 0 };

    expect(calculateMUVDuration({ ...rest, acceleration: 4 })).toEqual({
      duration: 5,
      targetPosition: 50,
    });
    expect(calculateMUVDuration({ ...rest, acceleration: -4 })).toEqual({
      duration: 5,
      targetPosition: -50,
    });
  });

  it("freia, para e volta quando não alcança o fim da pista", () => {
    // sobe até 0 m em 5 s e gasta mais 5 s para voltar a -50 m
    expect(
      calculateMUVDuration({
        ...track,
        initialPosition: -50,
        initialSpeed: 20,
        acceleration: -4,
      }),
    ).toEqual({ duration: 10, targetPosition: -50 });
  });

  it("é zero quando ela já está na ponta para onde iria", () => {
    expect(
      calculateMUVDuration({
        ...track,
        initialPosition: 50,
        initialSpeed: 10,
        acceleration: -2,
      }).duration,
    ).toBe(0);
  });

  it("é infinita quando nada a faz sair do lugar", () => {
    expect(
      calculateMUVDuration({
        ...track,
        initialPosition: 0,
        initialSpeed: 0,
        acceleration: 0,
      }).duration,
    ).toBe(Infinity);
  });

  it("termina sempre em uma ponta, sem sair da pista antes", () => {
    for (const initialPosition of [-50, -20, 0, 35, 50])
      for (const initialSpeed of [-30, -5, 0, 5, 30])
        for (const acceleration of [-10, -1, 1, 10]) {
          const movement = { initialPosition, initialSpeed, acceleration };
          const { duration, targetPosition } = calculateMUVDuration({
            ...track,
            ...movement,
          });
          const positionAt = (time: number) =>
            calculateMUVPosition(
              initialPosition,
              initialSpeed,
              acceleration,
              time,
            );

          expect(positionAt(duration)).toBeCloseTo(targetPosition);
          for (const part of [0.25, 0.5, 0.75])
            expect(Math.abs(positionAt(duration * part))).toBeLessThanOrEqual(
              50,
            );
        }
  });
});

describe("dados dos gráficos", () => {
  it("vão do instante zero até o tempo atual", () => {
    const positions = buildMUVGraphData(10, 5, 2, 3);
    expect(positions[0]).toEqual({ time: 0, space: 10 });
    expect(positions.at(-1)).toEqual({ time: 3, space: 34 });

    const speeds = buildMUVVelocityGraphData(5, 2, 3);
    expect(speeds[0]).toEqual({ time: 0, speed: 5 });
    expect(speeds.at(-1)).toEqual({ time: 3, speed: 11 });
  });
});
