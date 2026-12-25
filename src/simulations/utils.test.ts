import { describe, expect, it } from "vitest";

import {
  clampToTrack,
  getDraggedPosition,
  getGraphTime,
  getPixelsPerMeter,
  metersToPixels,
  renderHeight,
  roundUpNicely,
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
  it("põe Aline na altura certa, até fora da tela", () => {
    // imagem falsa, só com o que a função usa
    const image = {
      offsetHeight: 100,
      style: { transform: "" },
    } as unknown as HTMLElement;
    const scene = { image, sceneHeight: 80, trackHeight: 500 };

    renderHeight({ ...scene, height: 80 });
    expect(image.style.transform).toBe("translateY(0px)");
    renderHeight({ ...scene, height: 40 });
    expect(image.style.transform).toBe("translateY(200px)");
    renderHeight({ ...scene, height: 0 });
    expect(image.style.transform).toBe("translateY(400px)");

    // o chão a segura, mas nada a impede de sair por cima
    renderHeight({ ...scene, height: -40 });
    expect(image.style.transform).toBe("translateY(400px)");
    renderHeight({ ...scene, height: 160 });
    expect(image.style.transform).toBe("translateY(-400px)");
  });
});

describe("validações", () => {
  it("exige início da pista menor que o fim", () => {
    expect(validateTrack(0, 10)).toBe("");
    expect(validateTrack(10, 10)).not.toBe("");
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

describe("roundUpNicely", () => {
  it("sobe até o próximo número redondo", () => {
    expect(roundUpNicely(12)).toBe(20);
    expect(roundUpNicely(41)).toBe(50);
    expect(roundUpNicely(730)).toBe(1000);
    expect(roundUpNicely(0.3)).toBe(0.5);
  });

  it("não mexe no que já é redondo", () => {
    for (const value of [0.1, 1, 2, 50, 100, 1000])
      expect(roundUpNicely(value)).toBe(value);
  });
});

describe("getDraggedPosition", () => {
  // pista de 100 m em que cada metro ocupa 10 px
  const track = { from: 0, pixelsPerMeter: 10, min: -50, max: 50 };

  it("converte os pixels arrastados em metros", () => {
    expect(getDraggedPosition({ ...track, distancePx: 200 })).toBe(20);
    expect(getDraggedPosition({ ...track, distancePx: -300 })).toBe(-30);
  });

  it("arredonda para cerca de 1% da pista", () => {
    expect(getDraggedPosition({ ...track, distancePx: 123 })).toBe(12);
    // em uma pista de 10 m, o passo cai para 0,1 m
    expect(
      getDraggedPosition({
        from: 0,
        distancePx: 123,
        pixelsPerMeter: 100,
        min: 0,
        max: 10,
      }),
    ).toBe(1.2);
  });

  it("não deixa Aline sair da pista", () => {
    expect(getDraggedPosition({ ...track, distancePx: 9999 })).toBe(50);
    expect(getDraggedPosition({ ...track, distancePx: -9999 })).toBe(-50);
  });
});

describe("verifyValues", () => {
  const valid = {
    speed: 5,
    startPosition: 0,
    finalPosition: 10,
    duration: 2,
  };

  it("aceita valores corretos", () => {
    expect(verifyValues(valid)).toBe("");
  });

  it("explica o que impede o movimento", () => {
    expect(verifyValues({ ...valid, speed: 0 })).toContain("velocidade");
    expect(verifyValues({ ...valid, finalPosition: 0 })).toContain("pista");
    expect(verifyValues({ ...valid, duration: 0 })).toContain("destino");
  });

  it("no MUV, a velocidade pode ser zero se houver aceleração", () => {
    const rest = { ...valid, speed: 0 };

    expect(verifyValues({ ...rest, acceleration: -2 })).toBe("");
    expect(verifyValues({ ...rest, acceleration: 0 })).toContain("aceleração");
  });
});
