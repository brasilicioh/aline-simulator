import { useState } from "react";

import {
  applyEdit,
  type Track,
  type TrackEdit,
  type TrackField,
} from "../simulations/track";

// guarda a pista e a posição de Aline, ajustando uma à outra
export function useTrack(initialTrack: Track) {
  const [edit, setEdit] = useState<TrackEdit>({
    track: initialTrack,
    field: null,
    before: initialTrack,
  });

  // chamada ao entrar em um campo, segurar uma barra ou começar a arrastar Aline
  const startEdit = () => {
    setEdit((current) => ({ ...current, field: null }));
  };

  const editTrack = (field: TrackField, value: number) => {
    setEdit((current) => applyEdit(current, field, value));
  };

  return { ...edit.track, startEdit, editTrack };
}
