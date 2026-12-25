import { useEffect, useMemo, useRef, useState } from "react";

import { useAnimation } from "@animation";
import { useFallHeight } from "@hooks/useFallHeight";
import { useResize } from "@hooks/useResize";

import {
  pauseQLAnimation,
  resetQLAnimation,
  startQLAnimation,
} from "@ql/animate";
import { BODIES, EARTH, type Body } from "@ql/bodies";
import { calculateQLDuration, calculateQLHeight } from "@ql/formulas";
import { buildQLHeightGraphData, buildQLSpeedGraphData } from "@ql/graph";
import { verifyFall } from "@ql/scene";

import type { MoveStatus } from "../types";
import { getGraphTime, renderHeight } from "../utils";

import { QLSimFrame } from "@frames/QLSimFrame";

export function QLSimulator() {
  // estado que define o tipo de movimento atual da imagem
  const [moveType, setMoveType] = useState<MoveStatus>("start");

  // estados obtidos via entrada
  const {
    initialHeight,
    sceneHeight,
    startEdit,
    changeHeight,
    dragHeight,
    finishDrag,
  } = useFallHeight(80, 100);
  const [gravity, setGravity] = useState<number>(EARTH.gravity);
  const [body, setBody] = useState<Body>(EARTH);

  // estado que guarda quanto tempo de animação se passou
  const [timePassing, setTimePassing] = useState<number>(0);

  // tempo que Aline leva para chegar ao chão
  const duration = calculateQLDuration(initialHeight, gravity);

  // dados que montam os gráficos
  const graphTime = getGraphTime(timePassing, moveType);
  const heightGraphData = useMemo(
    () => buildQLHeightGraphData(initialHeight, gravity, graphTime),
    [initialHeight, gravity, graphTime],
  );
  const speedGraphData = useMemo(
    () => buildQLSpeedGraphData(gravity, graphTime),
    [gravity, graphTime],
  );

  // referências usadas para, respectivamente:
  // informações do corpo; delimitação da área de queda; progresso (0-1) de movimentação até o fim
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

  // escolher um astro muda o cenário e a gravidade
  const changeBody = (id: string) => {
    const newBody = BODIES.find((item) => item.id === id);
    if (!newBody) return;

    setBody(newBody);
    setGravity(newBody.gravity);
  };

  // motivo que impede o início, mostrado na tela (vazio quando está tudo certo)
  const error = verifyFall(initialHeight, gravity);

  // função utilitária que roda o movimento a partir de um progresso (0-1)
  const runAnimation = (initialProgress: number) => {
    setMoveType("moving");

    startQLAnimation({
      animation,
      duration,
      initialHeight,
      gravity,
      initialProgress,
      progressRef,
      setTimePassing,
      onHeightChange: renderAnimatedHeight,
      onFinish() {
        setMoveType("end");
      },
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
      sceneHeight={sceneHeight}
      startEdit={startEdit}
      changeHeight={changeHeight}
      dragHeight={dragHeight}
      finishDrag={finishDrag}
      gravity={gravity}
      setGravity={setGravity}
      body={body}
      changeBody={changeBody}
      timePassing={timePassing}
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
