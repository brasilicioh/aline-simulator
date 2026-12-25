import { useEffect, useMemo, useRef, useState } from "react";

import { useAnimation } from "@animation";
import { useResize } from "@hooks/useResize";
import { useTrack } from "@hooks/useTrack";

import {
  pauseMUVAnimation,
  resetMUVAnimation,
  startMUVAnimation,
} from "@muv/animate";
import {
  calculateMUVDuration,
  calculateMUVPosition,
  calculateMUVSpeed,
} from "@muv/formulas";
import { buildMUVGraphData, buildMUVVelocityGraphData } from "@muv/graph";

import type { MoveStatus } from "../types";
import { getGraphTime, renderPosition, verifyValues } from "../utils";

import SimFrame from "@frames/SimFrame";

export function MUVSimulator() {
  // estado que define o tipo de movimento atual da imagem
  const [moveType, setMoveType] = useState<MoveStatus>("start");

  // estados obtidos via entrada
  const [acceleration, setAcceleration] = useState<number>(2);
  const [speed, setSpeed] = useState<number>(10);

  // pista e posição de Aline: ao mudar uma, a outra se ajusta
  const {
    startPosition,
    initialPosition,
    finalPosition,
    editTrack,
    startEdit,
  } = useTrack({
    startPosition: -50,
    initialPosition: -50,
    finalPosition: 50,
  });

  // estado que guarda quanto tempo de animação se passou
  const [timePassing, setTimePassing] = useState<number>(0);

  // quanto tempo dura o movimento e em qual ponta da pista ele termina
  const { duration, targetPosition } = calculateMUVDuration({
    initialPosition,
    startPosition,
    finalPosition,
    initialSpeed: speed,
    acceleration,
  });

  // a velocidade muda em linha reta: os extremos estão no começo e no fim.
  // o zero sempre aparece no gráfico, para mostrar quando o sentido inverte
  const finalSpeed = Number.isFinite(duration)
    ? calculateMUVSpeed(speed, acceleration, duration)
    : speed;
  const minSpeed = Math.min(0, speed, finalSpeed);
  const maxSpeed = Math.max(0, speed, finalSpeed);

  // dados que montam os gráficos
  const graphTime = getGraphTime(timePassing, moveType);
  const positionGraphData = useMemo(
    () => buildMUVGraphData(initialPosition, speed, acceleration, graphTime),
    [initialPosition, speed, acceleration, graphTime],
  );
  const velocityGraphData = useMemo(
    () => buildMUVVelocityGraphData(speed, acceleration, graphTime),
    [speed, acceleration, graphTime],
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
    acceleration,
    startPosition,
    finalPosition,
    duration,
  });

  // função utilitária que roda o movimento a partir de um progresso (0-1)
  const runAnimation = (initialProgress: number) => {
    setMoveType("moving");

    startMUVAnimation({
      animation,
      duration,
      initialPosition,
      initialSpeed: speed,
      acceleration,
      targetPosition,
      startPosition,
      finalPosition,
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
    pauseMUVAnimation(animation);
    setMoveType("paused");
  };

  // função utilitária de continuação de movimento caso tenha parado
  const continueAnimation = () => {
    runAnimation(progressRef.current);
  };

  // função utilitária para voltar ao início
  const resetAnimation = () => {
    resetMUVAnimation({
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
  }, [moveType, initialPosition, startPosition, finalPosition]);

  // mantém Aline no ponto certo quando a janela muda de tamanho
  useResize(screenRef, () => {
    renderAnimatedPosition(
      calculateMUVPosition(initialPosition, speed, acceleration, timePassing),
    );
  });

  return (
    <SimFrame
      speed={speed}
      setSpeed={setSpeed}
      acceleration={acceleration}
      setAcceleration={setAcceleration}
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
      graphData={positionGraphData}
      duration={duration}
      velocityGraphData={velocityGraphData}
      minSpeed={minSpeed}
      maxSpeed={maxSpeed}
      error={error}
      isMUV={true}
    />
  );
}
