// funções que podem ser usadas em qualquer módulo

export function getPixelsPerMeter(
  startPosition: number,
  finalPosition: number,
  trackWidth: number,
  imageWidth: number,
) {
  return (trackWidth - imageWidth) / (finalPosition - startPosition);
}

export function metersToPixels(
  positionInMeters: number,
  startPosition: number,
  pixelsPerMeter: number,
) {
  return (positionInMeters - startPosition) * pixelsPerMeter;
}

// mantém a posição dentro da pista
export function clampToTrack(
  position: number,
  startPosition: number,
  finalPosition: number,
) {
  return Math.min(finalPosition, Math.max(startPosition, position));
}

export function validateTrack(startPosition: number, finalPosition: number) {
  if (startPosition >= finalPosition)
    return "Posição inicial deve ser menor que final";
  return "";
}

export function validateObjectPosition(
  position: number,
  startPosition: number,
  finalPosition: number,
) {
  if (position < startPosition)
    return `Posição deve ser no mínimo ${startPosition.toString()}`;
  if (position > finalPosition)
    return `Posição deve ser no máximo ${finalPosition.toString()}`;
  return "";
}

type RenderPositionProps = {
  image: HTMLElement | null;
  positionInMeters: number;
  startPosition: number;
  finalPosition: number;
  trackWidth: number;
};

export function renderPosition({
  image,
  positionInMeters,
  startPosition,
  finalPosition,
  trackWidth,
}: RenderPositionProps) {
  if (!image) return;
  // pista inválida: não há escala possível, Aline espera no início
  if (startPosition >= finalPosition) {
    image.style.transform = "translateX(0px)";
    return;
  }

  const pixelsPerMeter = getPixelsPerMeter(
    startPosition,
    finalPosition,
    trackWidth,
    image.offsetWidth,
  );
  const positionPx = metersToPixels(
    clampToTrack(positionInMeters, startPosition, finalPosition),
    startPosition,
    pixelsPerMeter,
  );
  image.style.transform = `translateX(${positionPx.toString()}px)`;
}

type VerifyMRUProps = {
  speed: number;
  startPosition: number;
  finalPosition: number;
  initialPosition: number;
  distanceToTravel: number;
};

export function verifyValues({
  speed,
  startPosition,
  finalPosition,
  initialPosition,
  distanceToTravel,
}: VerifyMRUProps) {
  if (speed === 0) return "A velocidade não pode ser zero: Aline não sairia do lugar.";
  if (startPosition >= finalPosition)
    return "O início da pista deve ser menor que o fim.";
  if (startPosition > initialPosition || finalPosition < initialPosition)
    return `Aline deve estar dentro da pista, entre ${startPosition.toString()} m e ${finalPosition.toString()} m.`;
  if (distanceToTravel === 0)
    return "Aline já está no destino. Mude a posição dela ou o sinal da velocidade.";
  return "";
}
