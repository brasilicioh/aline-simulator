// passos fáceis de ler, multiplicados por potências de 10
const NICE_STEPS = [1, 2, 2.5, 5, 10, 20, 25];

// marcas de um eixo: os dois extremos e, entre eles, valores redondos que o dividem
// em cerca de "intervals" partes. minGap é a menor distância até um extremo, em passos
export function getTicks(
  min: number,
  max: number,
  intervals = 5,
  minGap = 0.3,
): number[] {
  if (max <= min) return [min];

  const idealStep = (max - min) / intervals;
  const magnitude = 10 ** Math.floor(Math.log10(idealStep));
  const steps = NICE_STEPS.map((step) => step * magnitude).filter(
    (step) => step >= idealStep && step <= idealStep * 2.5,
  );

  // de preferência, um passo que também passe pelos extremos
  const isMultiple = (value: number, step: number) =>
    Math.abs(value / step - Math.round(value / step)) < 1e-9;
  const step =
    steps.find((item) => isMultiple(min, item) && isMultiple(max, item)) ??
    steps[0];

  const ticks = [min];
  for (let i = Math.ceil(min / step); i * step < max; i++) {
    const tick = Number((i * step).toPrecision(12));
    // pula as marcas que ficariam coladas nos extremos
    if (tick - min > step * minGap && max - tick > step * minGap)
      ticks.push(tick);
  }
  ticks.push(max);

  return ticks;
}
