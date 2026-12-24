import { describe, expect, it } from "vitest";

import {
  getPixelsPerMeter,
  metersToPixels,
  validateObjectPosition,
  validateTrack,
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

  it("exige a Aline dentro da pista", () => {
    expect(validateObjectPosition(5, 0, 10)).toBe("");
    expect(validateObjectPosition(-1, 0, 10)).not.toBe("");
    expect(validateObjectPosition(11, 0, 10)).not.toBe("");
  });
});
