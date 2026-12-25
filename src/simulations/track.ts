// a pista de MRU e MUV, com a posição de Aline nela

import { clampToTrack } from "./utils";

export type Track = {
  startPosition: number;
  initialPosition: number;
  finalPosition: number;
};

export type TrackField = keyof Track;

// o campo editado sempre vale; são os outros que se ajustam para Aline caber na pista
export function adjustTrack(
  track: Track,
  field: TrackField,
  value: number,
): Track {
  const newTrack = { ...track, [field]: value };
  const { startPosition, initialPosition, finalPosition } = newTrack;

  // Aline mudou de lugar: a pista cresce até ela
  if (field === "initialPosition")
    return {
      startPosition: Math.min(startPosition, initialPosition),
      initialPosition,
      finalPosition: Math.max(finalPosition, initialPosition),
    };

  // pista ao contrário: não há onde colocar Aline, quem avisa é o verifyValues
  if (startPosition >= finalPosition) return newTrack;

  // a pista mudou: Aline é levada para dentro dela
  return {
    ...newTrack,
    initialPosition: clampToTrack(
      initialPosition,
      startPosition,
      finalPosition,
    ),
  };
}

export type TrackEdit = {
  track: Track;
  field: TrackField | null; // campo que está sendo editado agora
  before: Track; // como a pista estava antes dessa edição
};

// enquanto o mesmo campo é editado, o ajuste sempre parte de como tudo estava antes:
// quem digita 400 e corrige para 40 termina com o fim da pista em 40, e não em 400
export function applyEdit(
  edit: TrackEdit,
  field: TrackField,
  value: number,
): TrackEdit {
  const before = edit.field === field ? edit.before : edit.track;
  return { track: adjustTrack(before, field, value), field, before };
}
