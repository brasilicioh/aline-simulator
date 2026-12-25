import { describe, expect, it } from "vitest";

import { formatNumber, formatPolynomial } from "./format";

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
