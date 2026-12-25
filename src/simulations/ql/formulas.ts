// fórmulas de queda livre: V0 = 0, g constante e sem resistência do ar

export function calculateQLHeight(
  initialHeight: number,
  gravity: number,
  time: number,
) {
  // o chão fica em 0 m
  return Math.max(0, initialHeight - (gravity * time * time) / 2);
}

export function calculateQLSpeed(gravity: number, time: number) {
  return gravity * time;
}

export function calculateQLDuration(initialHeight: number, gravity: number) {
  return Math.sqrt((2 * initialHeight) / gravity);
}
