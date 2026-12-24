import { describe, expect, it } from "vitest";

import {
  clampToTrack,
  getPixelsPerMeter,
  metersToPixels,
  validateObjectPosition,
  validateTrack,
  verifyValues,
} from "./utils";

describe("conversão de metros para pixels", () => {
  it("leva os extremos da pista às bordas da tela", () => {
    const scale = getPixelsPerMeter(-50, 50, 1096, 96);
    expect(scale).toBe(10);
    expect(metersToPixels(-50, -50, scale)).toBe(0);
    expect(metersToPixels(50, -50, scale)).toBe(1000);
  });
});

describe("validações", () => {
  it("exige início da pista menor que o fim", () => {
    expect(validateTrack(0, 10)).toBe("");
    expect(validateTrack(10, 10)).not.toBe("");
  });

  it("exige Aline dentro da pista", () => {
    expect(validateObjectPosition(5, 0, 10)).toBe("");
    expect(validateObjectPosition(-1, 0, 10)).not.toBe("");
    expect(validateObjectPosition(11, 0, 10)).not.toBe("");
  });
});

describe("clampToTrack", () => {
  it("mantém a posição entre o início e o fim da pista", () => {
    expect(clampToTrack(5, 0, 10)).toBe(5);
    expect(clampToTrack(-5, 0, 10)).toBe(0);
    expect(clampToTrack(50, 0, 10)).toBe(10);
  });
});

describe("verifyValues", () => {
  const valid = {
    speed: 5,
    startPosition: 0,
    finalPosition: 10,
    initialPosition: 0,
    distanceToTravel: 10,
  };

  it("aceita valores corretos", () => {
    expect(verifyValues(valid)).toBe("");
  });

  it("explica o que impede o movimento", () => {
    expect(verifyValues({ ...valid, speed: 0 })).toContain("velocidade");
    expect(verifyValues({ ...valid, finalPosition: 0 })).toContain("pista");
    expect(verifyValues({ ...valid, initialPosition: 30 })).toContain("dentro");
    expect(verifyValues({ ...valid, distanceToTravel: 0 })).toContain(
      "destino",
    );
  });
});
