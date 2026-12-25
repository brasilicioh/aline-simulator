// fórmulas de queda livre: V0 = 0, g constante e sem resistência do ar.
// com g negativa, as mesmas contas levam Aline para cima

export function calculateQLHeight(
  initialHeight: number,
  gravity: number,
  time: number,
) {
  // o chão fica em 0 m
  return Math.max(0, initialHeight - (gravity * time * time) / 2);
}

// positiva para baixo, negativa para cima
export function calculateQLSpeed(gravity: number, time: number) {
  return gravity * time;
}

// tempo para ir da altura inicial até a final, que na queda é o chão
export function calculateQLDuration(
  initialHeight: number,
  gravity: number,
  finalHeight = 0,
) {
  return Math.sqrt((2 * (initialHeight - finalHeight)) / gravity);
}
