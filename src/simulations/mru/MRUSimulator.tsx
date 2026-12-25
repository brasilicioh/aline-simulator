import { useEffect, useMemo, useRef, useState } from "react";

import { useAnimation } from "@animation";
import { useResize } from "@hooks/useResize";
import { useTrack } from "@hooks/useTrack";

import { buildMRUGraphData } from "@mru/graph";
import { calculateMRUDuration, calculateMRUPosition } from "@mru/formulas";
import {
  startMRUAnimation,
  pauseMRUAnimation,
  resetMRUAnimation,
} from "@mru/animate";

import type { MoveStatus } from "../types";
import { getGraphTime, renderPosition, verifyValues } from "../utils";

import SimFrame from "@frames/SimFrame";

export function MRUSimulator() {
  // estado que define o tipo de movimento atual da imagem
  const [moveType, setMoveType] = useState<MoveStatus>("start");

  // estados obtidos via entrada
  const [speed, setSpeed] = useState<number>(5);

  // pista e posição de Aline: ao mudar uma, a outra se ajusta
  const {
    startPosition,
    initialPosition,
    finalPosition,
    editTrack,
    startEdit,
  } = useTrack({
    startPosition: 0,
    initialPosition: 0,
    finalPosition: 10,
  });

  // estado que guarda quanto tempo de animação se passou
  const [timePassing, setTimePassing] = useState<number>(0);

  // constantes usadas em cálculo, respectivamente:
  // posição final "alvo"; distância a ser percorrida; a duração nesse percurso
  const targetPosition = speed > 0 ? finalPosition : startPosition;
  const distanceToTravel = Math.abs(targetPosition - initialPosition);
  const duration = calculateMRUDuration(speed, distanceToTravel);

  // dados que montam o gráfico
  const graphTime = getGraphTime(timePassing, moveType);
  const graphData = useMemo(
    () => buildMRUGraphData(speed, initialPosition, targetPosition, graphTime),
    [speed, initialPosition, targetPosition, graphTime],
  );

  // referências usadas para, respectivamente:
  // informações do corpo; delimitação da "pista de movimento"; progresso (0-1) de movimentação até o fim
  const imageRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);

  // constante que guarda as funções de movimento
  const animation = useAnimation();

  // função utilitária de renderização
  const renderAnimatedPosition = (position: number) => {
    renderPosition({
      image: imageRef.current,
      positionInMeters: position,
      startPosition,
      finalPosition,
      trackWidth: screenRef.current?.clientWidth ?? 0,
    });
  };

  // motivo que impede o início, mostrado na tela (vazio quando está tudo certo)
  const error = verifyValues({
    speed,
    startPosition,
    finalPosition,
    duration,
  });

  // função utilitária que roda o movimento a partir de um progresso (0-1)
  const runAnimation = (initialProgress: number) => {
    setMoveType("moving");

    startMRUAnimation({
      animation,
      duration,
      initialPosition,
      targetPosition,
      initialProgress,
      progressRef,
      setTimePassing,
      onPositionChange: renderAnimatedPosition,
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
    pauseMRUAnimation(animation);
    setMoveType("paused");
  };

  // função utilitária de continuação de movimento caso tenha parado
  const continueAnimation = () => {
    runAnimation(progressRef.current);
  };

  // função utilitária para voltar ao início
  const resetAnimation = () => {
    resetMRUAnimation({
      animation,
      progressRef,
      setTimePassing,
      onResetPosition() {
        renderAnimatedPosition(initialPosition);
      },
    });
    setMoveType("start");
  };

  // hook que renderiza posição da imagem na tela conforme entradas
  useEffect(() => {
    if (moveType !== "start") return;
    renderPosition({
      image: imageRef.current,
      positionInMeters: initialPosition,
      startPosition,
      finalPosition,
      trackWidth: screenRef.current?.clientWidth ?? 0,
    });
  }, [initialPosition, startPosition, finalPosition, moveType]);

  // mantém Aline no ponto certo quando a janela muda de tamanho
  useResize(screenRef, () => {
    renderAnimatedPosition(
      timePassing === 0
        ? initialPosition
        : calculateMRUPosition(
            initialPosition,
            targetPosition,
            speed,
            timePassing,
          ),
    );
  });

  return (
    <>
      <SimFrame
        speed={speed}
        setSpeed={setSpeed}
        startPosition={startPosition}
        initialPosition={initialPosition}
        finalPosition={finalPosition}
        editTrack={editTrack}
        startEdit={startEdit}
        timePassing={timePassing}
        setTimePassing={setTimePassing}
        moveType={moveType}
        screenRef={screenRef}
        imageRef={imageRef}
        startAnimation={startAnimation}
        pauseAnimation={pauseAnimation}
        continueAnimation={continueAnimation}
        resetAnimation={resetAnimation}
        graphData={graphData}
        duration={duration}
        error={error}
        isMUV={false}
      />
    </>
  );
}
