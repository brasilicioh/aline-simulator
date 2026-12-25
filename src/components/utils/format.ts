// textos com números no padrão brasileiro (vírgula decimal)

// 6.0876 vira "6,09" e 5 vira "5"; com minDigits = 2, 5 vira "5,00"
export function formatNumber(value: number, maxDigits = 2, minDigits = 0) {
  // o "+ 0" troca um eventual -0 por 0
  const rounded = Number(value.toFixed(maxDigits)) + 0;

  return rounded.toLocaleString("pt-BR", {
    useGrouping: false,
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  });
}

// valor sobre a animação, sempre com as mesmas casas para não tremer:
// os números grandes dispensam as casas decimais, e assim cabem na tela
export function formatReadout(value: number, digits = 2) {
  const visibleDigits = Math.abs(value) < 10000 ? digits : 0;
  return formatNumber(value, visibleDigits, visibleDigits);
}

const compactFormat = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});

// marca de um eixo, no menor espaço possível: 250000 vira "250 mil"
export function formatTick(value: number) {
  const size = Math.abs(value);
  if (size >= 100000) return compactFormat.format(value);
  if (size >= 1000) return formatNumber(value, 0);
  return formatNumber(value, size >= 100 ? 1 : 2);
}

const POWERS = ["", "t", "t²"];

// monta uma função do tempo a partir dos coeficientes:
// [-50, 10, 1] vira "-50 + 10t + t²"
export function formatPolynomial(coefficients: number[]) {
  let text = "";

  coefficients.forEach((coefficient, power) => {
    const variable = POWERS[power];
    const number = formatNumber(Math.abs(coefficient), 3);
    if (number === "0") return;

    if (text !== "") text += coefficient < 0 ? " - " : " + ";
    else if (coefficient < 0) text += "-";

    // "1t" se escreve só "t"
    text += number === "1" && variable !== "" ? variable : number + variable;
  });

  return text === "" ? "0" : text;
}
