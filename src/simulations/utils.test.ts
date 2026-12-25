import { describe, expect, it } from "vitest";

import {
  clampToTrack,
  getGraphTime,
  getPixelsPerMeter,
  metersToPixels,
  renderHeight,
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

describe("renderHeight", () => {
  it("desce Aline do alto da tela até o chão", () => {
    // imagem falsa, só com o que a função usa
    const image = {
      offsetHeight: 100,
      style: { transform: "" },
    } as unknown as HTMLElement;
    const scene = { image, initialHeight: 80, trackHeight: 500 };

    renderHeight({ ...scene, height: 80 });
    expect(image.style.transform).toBe("translateY(0px)");
    renderHeight({ ...scene, height: 40 });
    expect(image.style.transform).toBe("translateY(200px)");
    renderHeight({ ...scene, height: 0 });
    expect(image.style.transform).toBe("translateY(400px)");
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

describe("getGraphTime", () => {
  it("anda em passos durante o movimento e fica exato quando ele para", () => {
    expect(getGraphTime(1.234, "moving")).toBeCloseTo(1.2);
    expect(getGraphTime(1.234, "paused")).toBe(1.234);
    expect(getGraphTime(1.234, "end")).toBe(1.234);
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
    duration: 2,
  };

  it("aceita valores corretos", () => {
    expect(verifyValues(valid)).toBe("");
  });

  it("explica o que impede o movimento", () => {
    expect(verifyValues({ ...valid, speed: 0 })).toContain("velocidade");
    expect(verifyValues({ ...valid, finalPosition: 0 })).toContain("pista");
    expect(verifyValues({ ...valid, initialPosition: 30 })).toContain("dentro");
    expect(verifyValues({ ...valid, duration: 0 })).toContain("destino");
  });

  it("no MUV, a velocidade pode ser zero se houver aceleração", () => {
    const rest = { ...valid, speed: 0 };

    expect(verifyValues({ ...rest, acceleration: -2 })).toBe("");
    expect(verifyValues({ ...rest, acceleration: 0 })).toContain("aceleração");
  });
});
