import { useEffect, useMemo, useRef, useState } from "react";

import { useAnimation } from "@animation";
import { useFallHeight } from "@hooks/useFallHeight";
import { useResize } from "@hooks/useResize";

import {
  leaveScene,
  pauseQLAnimation,
  resetQLAnimation,
  startQLAnimation,
} from "@ql/animate";
import { BODIES, CUSTOM, EARTH, type Place } from "@ql/bodies";
import { calculateQLDuration, calculateQLHeight } from "@ql/formulas";
import { buildQLHeightGraphData, buildQLSpeedGraphData } from "@ql/graph";
import { getExitHeight, getFinalHeight, verifyFall } from "@ql/scene";

import type { MoveStatus } from "../types";
import { getGraphTime, renderHeight } from "../utils";

import { QLSimFrame } from "@frames/QLSimFrame";

export function QLSimulator() {
  // estado que define o tipo de movimento atual da imagem
  const [moveType, setMoveType] = useState<MoveStatus>("start");

  // estados obtidos via entrada
  const {
    initialHeight,
    gravity,
    sceneHeight,
    startEdit,
    changeHeight,
    changeGravity,
    dragHeight,
    finishDrag,
  } = useFallHeight(80, EARTH.gravity);
  const [place, setPlace] = useState<Place>(EARTH);

  // estado que guarda quanto tempo de animação se passou
  const [timePassing, setTimePassing] = useState<number>(0);

  // altura em que os números param (o chão ou o topo da cena) e quanto tempo Aline leva
  const finalHeight = getFinalHeight(gravity, sceneHeight);
  const duration = calculateQLDuration(initialHeight, gravity, finalHeight);

  // na subida, Aline segue para fora da tela, mas os números e os gráficos param no topo
  const shownTime = timePassing > duration ? duration : timePassing;

  // dados que montam os gráficos
  const graphTime = getGraphTime(shownTime, moveType);
  const heightGraphData = useMemo(
    () => buildQLHeightGraphData(initialHeight, gravity, graphTime),
    [initialHeight, gravity, graphTime],
  );
  const speedGraphData = useMemo(
    () => buildQLSpeedGraphData(gravity, graphTime),
    [gravity, graphTime],
  );

  // referências usadas para, respectivamente:
  // informações do corpo; delimitação da área do movimento; progresso (0-1) de movimentação até o fim
  const imageRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);

  // constante que guarda as funções de movimento
  const animation = useAnimation();

  // função utilitária de renderização
  const renderAnimatedHeight = (height: number) => {
    renderHeight({
      image: imageRef.current,
      height,
      sceneHeight,
      trackHeight: screenRef.current?.clientHeight ?? 0,
    });
  };

  // escolher um astro muda o cenário e a gravidade;
  // no espaço personalizado, continua valendo a gravidade que estava
  const changePlace = (id: string) => {
    const body = BODIES.find((item) => item.id === id);
    setPlace(body ?? CUSTOM);
    if (!body) return;

    startEdit();
    changeGravity(body.gravity);
  };

  // mexeu na gravidade à mão: não é mais a do astro escolhido
  const editGravity = (newGravity: number) => {
    // ao sair do campo sem mudar nada, chega o mesmo valor
    if (newGravity === gravity) return;

    setPlace(CUSTOM);
    changeGravity(newGravity);
  };

  // motivo que impede o início, mostrado na tela (vazio quando está tudo certo)
  const error = verifyFall(initialHeight, gravity, sceneHeight);

  // função utilitária que roda o movimento a partir de um progresso (0-1)
  const runAnimation = (initialProgress: number) => {
    setMoveType("moving");

    startQLAnimation({
      animation,
      duration,
      initialHeight,
      finalHeight,
      gravity,
      initialProgress,
      progressRef,
      setTimePassing,
      onHeightChange: renderAnimatedHeight,
      onFinish() {
        setMoveType("end");
        if (gravity < 0) riseOutOfScreen();
      },
    });
  };

  // função utilitária que leva Aline do topo da cena para fora da tela
  const riseOutOfScreen = () => {
    leaveScene({
      animation,
      duration,
      exitDuration: calculateQLDuration(
        initialHeight,
        gravity,
        getExitHeight(sceneHeight),
      ),
      initialHeight,
      gravity,
      setTimePassing,
      onHeightChange: renderAnimatedHeight,
    });
  };

  // função utilitária de animação do início
  const startAnimation = () => {
    if (error) return;
    runAnimation(0);
  };

  // função utilitária de parada
  const pauseAnimation = () => {
    pauseQLAnimation(animation);
    setMoveType("paused");
  };

  // função utilitária de continuação de movimento caso tenha parado
  const continueAnimation = () => {
    runAnimation(progressRef.current);
  };

  // função utilitária para voltar ao início
  const resetAnimation = () => {
    resetQLAnimation({
      animation,
      progressRef,
      setTimePassing,
      onResetHeight() {
        renderAnimatedHeight(initialHeight);
      },
    });
    setMoveType("start");
  };

  // hook que coloca Aline na altura inicial conforme entradas
  useEffect(() => {
    if (moveType !== "start") return;
    renderHeight({
      image: imageRef.current,
      height: initialHeight,
      sceneHeight,
      trackHeight: screenRef.current?.clientHeight ?? 0,
    });
  }, [moveType, initialHeight, sceneHeight]);

  // mantém Aline na altura certa quando a janela muda de tamanho
  useResize(screenRef, () => {
    renderAnimatedHeight(
      calculateQLHeight(initialHeight, gravity, timePassing),
    );
  });

  return (
    <QLSimFrame
      initialHeight={initialHeight}
      finalHeight={finalHeight}
      sceneHeight={sceneHeight}
      startEdit={startEdit}
      changeHeight={changeHeight}
      dragHeight={dragHeight}
      finishDrag={finishDrag}
      gravity={gravity}
      editGravity={editGravity}
      place={place}
      changePlace={changePlace}
      timePassing={timePassing}
      shownTime={shownTime}
      moveType={moveType}
      screenRef={screenRef}
      imageRef={imageRef}
      startAnimation={startAnimation}
      pauseAnimation={pauseAnimation}
      continueAnimation={continueAnimation}
      resetAnimation={resetAnimation}
      heightGraphData={heightGraphData}
      speedGraphData={speedGraphData}
      duration={duration}
      error={error}
    />
  );
}
