import { useState } from "react";

import { fitScene, SCENE_HEIGHT } from "@ql/scene";

type State = {
  initialHeight: number; // de onde Aline parte
  gravity: number;
  sceneHeight: number; // topo da cena
  sceneBefore: number; // como o topo estava antes da edição atual
};

// guarda a altura inicial e a gravidade, e ajusta a cena a elas.
// o ajuste sempre parte de como a cena estava antes da edição:
// ao digitar 50, o "5" do meio do caminho não muda o resultado
export function useFallHeight(initialHeight: number, gravity: number) {
  const [fall, setFall] = useState<State>({
    initialHeight,
    gravity,
    sceneHeight: SCENE_HEIGHT,
    sceneBefore: SCENE_HEIGHT,
  });

  // chamada ao entrar no campo, segurar a barra ou começar a arrastar Aline
  const startEdit = () => {
    setFall((state) => ({ ...state, sceneBefore: state.sceneHeight }));
  };

  const change = (changes: { initialHeight?: number; gravity?: number }) => {
    setFall((state) => {
      const next = { ...state, ...changes };
      return {
        ...next,
        sceneHeight: fitScene(
          next.sceneBefore,
          next.initialHeight,
          next.gravity,
        ),
      };
    });
  };

  // pela barra ou pelo campo, a cena se ajusta na hora
  const changeHeight = (height: number) => {
    change({ initialHeight: height });
  };
  const changeGravity = (newGravity: number) => {
    change({ gravity: newGravity });
  };

  // arrastando Aline, a cena fica parada...
  const dragHeight = (height: number) => {
    setFall((state) => ({ ...state, initialHeight: height }));
  };

  // ...e só se ajusta quando ela é solta
  const finishDrag = () => {
    change({});
  };

  return {
    initialHeight: fall.initialHeight,
    gravity: fall.gravity,
    sceneHeight: fall.sceneHeight,
    startEdit,
    changeHeight,
    changeGravity,
    dragHeight,
    finishDrag,
  };
}
