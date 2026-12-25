// funções que podem ser usadas em qualquer módulo

import type { MoveStatus } from "./types";

const GRAPH_FPS = 20;

// redesenhar os gráficos é pesado: durante o movimento, eles acompanham o tempo
// em passos curtos, e assim a animação continua lisa até em celulares simples
export function getGraphTime(timePassing: number, moveType: MoveStatus) {
  if (moveType !== "moving") return timePassing;
  return Math.floor(timePassing * GRAPH_FPS) / GRAPH_FPS;
}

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
    return "O início da pista deve ser menor que o fim.";
  return "";
}

export function validateObjectPosition(
  position: number,
  startPosition: number,
  finalPosition: number,
) {
  if (position < startPosition || position > finalPosition)
    return `Aline deve estar dentro da pista, entre ${startPosition.toString()} m e ${finalPosition.toString()} m.`;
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

type RenderHeightProps = {
  image: HTMLElement | null;
  height: number;
  initialHeight: number;
  trackHeight: number;
};

// queda livre: a mesma conversão de metros para pixels, mas na vertical
export function renderHeight({
  image,
  height,
  initialHeight,
  trackHeight,
}: RenderHeightProps) {
  if (!image) return;

  const pixelsPerMeter = getPixelsPerMeter(
    0,
    initialHeight,
    trackHeight,
    image.offsetHeight,
  );
  // na tela, os pixels crescem para baixo: conta o quanto já caiu
  const fallenPx = metersToPixels(initialHeight, height, pixelsPerMeter);
  image.style.transform = `translateY(${fallenPx.toString()}px)`;
}

type VerifyProps = {
  speed: number;
  acceleration?: number; // só existe no MUV
  startPosition: number;
  finalPosition: number;
  initialPosition: number;
  duration: number;
};

// motivo que impede o movimento (vazio quando está tudo certo)
export function verifyValues({
  speed,
  acceleration,
  startPosition,
  finalPosition,
  initialPosition,
  duration,
}: VerifyProps) {
  if (speed === 0 && acceleration === undefined)
    return "A velocidade não pode ser zero: Aline não sairia do lugar.";
  if (speed === 0 && acceleration === 0)
    return "Velocidade e aceleração não podem ser zero ao mesmo tempo: Aline não sairia do lugar.";

  const positionError =
    validateTrack(startPosition, finalPosition) ||
    validateObjectPosition(initialPosition, startPosition, finalPosition);
  if (positionError) return positionError;

  if (duration === 0)
    return `Aline já está no destino. Mude a posição dela ou o sinal da ${speed === 0 ? "aceleração" : "velocidade"}.`;
  return "";
}
