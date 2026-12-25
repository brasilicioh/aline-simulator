// fórmulas de MUV (aceleração constante)

export function calculateMUVPosition(
  initialPosition: number,
  initialSpeed: number,
  acceleration: number,
  time: number,
) {
  return (
    initialPosition + initialSpeed * time + (acceleration * time * time) / 2
  );
}

export function calculateMUVSpeed(
  initialSpeed: number,
  acceleration: number,
  time: number,
) {
  return initialSpeed + acceleration * time;
}

// primeiro instante, depois de t = 0, em que o corpo percorre "displacement"
// (Infinity quando ele nunca chega lá)
export function calculateMUVTimeToReach(
  displacement: number,
  initialSpeed: number,
  acceleration: number,
) {
  // sem aceleração é um MRU: ΔS = v0·t
  if (acceleration === 0) {
    const time = displacement / initialSpeed;
    return time > 0 ? time : Infinity;
  }

  // Bhaskara em (a/2)t² + v0·t - ΔS = 0
  const delta = initialSpeed ** 2 + 2 * acceleration * displacement;
  if (delta < 0) return Infinity;

  const times = [
    (-initialSpeed + Math.sqrt(delta)) / acceleration,
    (-initialSpeed - Math.sqrt(delta)) / acceleration,
  ];

  // menor raiz positiva; sem nenhuma, Math.min() devolve Infinity
  return Math.min(...times.filter((time) => time > 0));
}

type MUVDurationProps = {
  initialPosition: number;
  startPosition: number;
  finalPosition: number;
  initialSpeed: number;
  acceleration: number;
};

// o movimento termina quando Aline chega a uma das pontas da pista:
// calcula o tempo até cada uma e fica com a primeira
export function calculateMUVDuration({
  initialPosition,
  startPosition,
  finalPosition,
  initialSpeed,
  acceleration,
}: MUVDurationProps): { duration: number; targetPosition: number } {
  // quem dá o sentido é a velocidade; do repouso, é a aceleração
  const direction = Math.sign(initialSpeed) || Math.sign(acceleration);

  // já está na ponta para onde iria
  if (direction > 0 && initialPosition >= finalPosition)
    return { duration: 0, targetPosition: finalPosition };
  if (direction < 0 && initialPosition <= startPosition)
    return { duration: 0, targetPosition: startPosition };

  const [timeToStart, timeToFinal] = [startPosition, finalPosition].map(
    (edge) =>
      calculateMUVTimeToReach(
        edge - initialPosition,
        initialSpeed,
        acceleration,
      ),
  );

  return timeToStart < timeToFinal
    ? { duration: timeToStart, targetPosition: startPosition }
    : { duration: timeToFinal, targetPosition: finalPosition };
}
