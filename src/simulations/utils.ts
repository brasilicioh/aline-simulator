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

// arredonda para cima até um número fácil de ler: 1, 2 ou 5 seguido de zeros
export function roundUpNicely(value: number) {
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const multiple = [1, 2, 5].find((item) => item * magnitude >= value) ?? 10;
  return multiple * magnitude;
}

type DraggedPositionProps = {
  from: number; // posição em que Aline estava, em metros
  distancePx: number; // quanto ela foi arrastada, em pixels
  pixelsPerMeter: number;
  min: number;
  max: number;
};

// posição para onde Aline foi arrastada, em passos de cerca de 1% da escala,
// para cair em valores redondos em vez de 12,3847 m
export function getDraggedPosition({
  from,
  distancePx,
  pixelsPerMeter,
  min,
  max,
}: DraggedPositionProps) {
  const step = roundUpNicely((max - min) / 100);
  const position = from + distancePx / pixelsPerMeter;
  const rounded = Number((Math.round(position / step) * step).toPrecision(12));
  return clampToTrack(rounded, min, max);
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
  sceneHeight: number; // altura do topo da cena, em metros
  trackHeight: number;
};

// queda livre: a mesma conversão de metros para pixels, mas na vertical
export function renderHeight({
  image,
  height,
  sceneHeight,
  trackHeight,
}: RenderHeightProps) {
  if (!image) return;

  const pixelsPerMeter = getPixelsPerMeter(
    0,
    sceneHeight,
    trackHeight,
    image.offsetHeight,
  );
  // na tela, os pixels crescem para baixo: conta a partir do topo da cena
  const distancePx = metersToPixels(
    sceneHeight,
    // só o chão segura Aline: para cima, ela pode passar do topo e sair da tela
    Math.max(0, height),
    pixelsPerMeter,
  );
  image.style.transform = `translateY(${distancePx.toString()}px)`;
}

type VerifyProps = {
  speed: number;
  acceleration?: number; // só existe no MUV
  startPosition: number;
  finalPosition: number;
  duration: number;
};

// motivo que impede o movimento (vazio quando está tudo certo)
export function verifyValues({
  speed,
  acceleration,
  startPosition,
  finalPosition,
  duration,
}: VerifyProps) {
  if (speed === 0 && acceleration === undefined)
    return "A velocidade não pode ser zero: Aline não sairia do lugar.";
  if (speed === 0 && acceleration === 0)
    return "Velocidade e aceleração não podem ser zero ao mesmo tempo: Aline não sairia do lugar.";

  const trackError = validateTrack(startPosition, finalPosition);
  if (trackError) return trackError;

  if (duration === 0)
    return `Aline já está no destino. Aumente a pista, mude a posição dela ou o sinal da ${speed === 0 ? "aceleração" : "velocidade"}.`;
  return "";
}
