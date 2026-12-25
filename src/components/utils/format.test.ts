import { describe, expect, it } from "vitest";

import {
  formatNumber,
  formatPolynomial,
  formatReadout,
  formatTick,
} from "./format";

describe("formatNumber", () => {
  it("arredonda e usa vírgula", () => {
    expect(formatNumber(6.0876)).toBe("6,09");
    expect(formatNumber(5)).toBe("5");
  });

  it("completa com zeros quando pedimos casas fixas", () => {
    expect(formatNumber(5, 2, 2)).toBe("5,00");
  });

  it("nunca mostra -0", () => {
    expect(formatNumber(-0.001)).toBe("0");
  });
});

describe("números grandes", () => {
  it("sobre a animação, perdem as casas decimais", () => {
    expect(formatReadout(1.5)).toBe("1,50");
    expect(formatReadout(1.5, 3)).toBe("1,500");
    expect(formatReadout(-123456.7)).toBe("-123457");
  });

  it("nos eixos, ficam abreviados", () => {
    expect(formatTick(17.32)).toBe("17,32");
    expect(formatTick(1234.5)).toBe("1235");
    // o Intl separa o número da palavra com um espaço que não quebra a linha
    expect(formatTick(250000).replace(/\s/, " ")).toBe("250 mil");
    expect(formatTick(-1000000).replace(/\s/, " ")).toBe("-1 mi");
  });
});

describe("formatPolynomial", () => {
  it("monta a função horária", () => {
    expect(formatPolynomial([-50, 10, 2])).toBe("-50 + 10t + 2t²");
  });

  it("esconde os termos nulos e acerta os sinais", () => {
    expect(formatPolynomial([100, 0, -4.9])).toBe("100 - 4,9t²");
    expect(formatPolynomial([0, -5])).toBe("-5t");
    expect(formatPolynomial([0, 0])).toBe("0");
  });

  it("escreve t em vez de 1t", () => {
    expect(formatPolynomial([1, 1, 1])).toBe("1 + t + t²");
  });
});
