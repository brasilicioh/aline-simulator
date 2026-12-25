import { useState } from "react";

import { fitScene } from "@ql/scene";

type State = {
  initialHeight: number; // de onde Aline cai
  sceneHeight: number; // topo da cena
  sceneBefore: number; // como o topo estava antes da edição atual
};

// guarda a altura inicial e ajusta a cena a ela.
// o ajuste sempre parte de como a cena estava antes da edição:
// ao digitar 50, o "5" do meio do caminho não muda o resultado
export function useFallHeight(initialHeight: number, sceneHeight: number) {
  const [heights, setHeights] = useState<State>({
    initialHeight,
    sceneHeight,
    sceneBefore: sceneHeight,
  });

  // chamada ao entrar no campo, segurar a barra ou começar a arrastar Aline
  const startEdit = () => {
    setHeights((state) => ({ ...state, sceneBefore: state.sceneHeight }));
  };

  // pela barra ou pelo campo, a cena se ajusta na hora
  const changeHeight = (height: number) => {
    setHeights(({ sceneBefore }) => ({
      initialHeight: height,
      sceneHeight: fitScene(sceneBefore, height),
      sceneBefore,
    }));
  };

  // arrastando Aline, a cena fica parada...
  const dragHeight = (height: number) => {
    setHeights((state) => ({ ...state, initialHeight: height }));
  };

  // ...e só se ajusta quando ela é solta
  const finishDrag = () => {
    setHeights((state) => ({
      ...state,
      sceneHeight: fitScene(state.sceneBefore, state.initialHeight),
    }));
  };

  return {
    initialHeight: heights.initialHeight,
    sceneHeight: heights.sceneHeight,
    startEdit,
    changeHeight,
    dragHeight,
    finishDrag,
  };
}
