// funções que ligam o movimento físico à animação do sprite

export type Facing = "left" | "right";

export const RUN_FRAMES = 8;

// quadros por segundo com Aline quase parada e quanto aumenta a cada m/s
const BASE_FPS = 8;
const FPS_PER_SPEED = 0.12;

// distância percorrida (sempre positiva), considerando a inversão de sentido
export function getDistanceTravelled(
  speed: number,
  acceleration: number,
  time: number,
) {
  const displacement = (t: number) => speed * t + (acceleration * t * t) / 2;

  const turnTime = acceleration === 0 ? Infinity : -speed / acceleration;
  if (turnTime <= 0 || turnTime >= time) return Math.abs(displacement(time));

  const turn = displacement(turnTime);
  return Math.abs(turn) + Math.abs(displacement(time) - turn);
}

// quanto mais rápido Aline corre, mais rápido os quadros passam
export function getRunFrame(speed: number, acceleration: number, time: number) {
  const distance = getDistanceTravelled(speed, acceleration, time);
  return Math.floor(BASE_FPS * time + FPS_PER_SPEED * distance) % RUN_FRAMES;
}

// arrastando Aline, ela dá um passo a cada 1% da pista
export function getDragFrame(position: number, trackLength: number) {
  const steps = Math.abs(Math.round((position / trackLength) * 100));
  return steps % RUN_FRAMES;
}

export function getFacing(
  speed: number,
  acceleration: number,
  time: number,
): Facing {
  const currentSpeed = speed + acceleration * time;
  // com velocidade nula, ela olha para onde a aceleração vai levá-la
  const direction = currentSpeed === 0 ? acceleration : currentSpeed;
  return direction < 0 ? "left" : "right";
}
