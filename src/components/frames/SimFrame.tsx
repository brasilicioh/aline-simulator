import { useRef, useState, type RefObject } from "react";
import { MdSwapHoriz } from "react-icons/md";

import { PositionTimeChart } from "@charts/PositionTimeChart";
import { SpeedTimeChart } from "@charts/SpeedTimeChart";

import { useDrag } from "@hooks/useDrag";

import { calculateMUVPosition, calculateMUVSpeed } from "@muv/formulas";

import { AlineSprite } from "@sprites/AlineSprite";
import {
  getDragFrame,
  getFacing,
  getRunFrame,
  type Facing,
} from "@sprites/motion";

import type { TrackField } from "../../simulations/track";
import type { MoveStatus } from "../../simulations/types";
import { getDraggedPosition, getPixelsPerMeter } from "../../simulations/utils";

import { formatNumber, formatPolynomial, formatReadout } from "@utils/format";
import { SimControls } from "@utils/SimControls";
import { SimReadout } from "@utils/SimReadout";
import { SimWarning } from "@utils/SimWarning";
import { SliderControl } from "@utils/SliderControl";

interface SimProps {
  //common data from the prop drilling
  speed: number;
  setSpeed: (speed: number) => void;

  // só no MUV
  acceleration?: number;
  setAcceleration?: (acceleration: number) => void;

  // pista e posição de Aline nela
  startPosition: number;
  initialPosition: number;
  finalPosition: number;
  editTrack: (field: TrackField, value: number) => void;
  startEdit: () => void;

  timePassing: number;
  setTimePassing?: (timePassing: number) => void;

  moveType: MoveStatus;

  //referencepoints to animate the image and div
  screenRef: RefObject<HTMLDivElement | null>;
  imageRef: RefObject<HTMLDivElement | null>;

  //animation section
  startAnimation: () => void;
  pauseAnimation: () => void;
  continueAnimation: () => void;
  resetAnimation: () => void;

  //plott
  graphData: { time: number; space: number }[];
  duration: number;

  // só no MUV: gráfico de velocidade
  velocityGraphData?: { time: number; speed: number }[];
  minSpeed?: number;
  maxSpeed?: number;

  // motivo que impede a simulação de iniciar (vazio quando está tudo certo)
  error?: string;

  // frame settings
  isMUV?: boolean;
}

export default function SimFrame({
  speed,
  setSpeed,
  acceleration = 0,
  setAcceleration,
  startPosition,
  initialPosition,
  finalPosition,
  editTrack,
  startEdit,
  timePassing,
  moveType,

  screenRef,
  imageRef,

  startAnimation,
  pauseAnimation,
  continueAnimation,
  resetAnimation,

  graphData,
  duration,

  velocityGraphData,
  minSpeed = 0,
  maxSpeed = 0,

  error = "",

  isMUV = false,
}: SimProps) {
  const isRunning = moveType === "moving" || moveType === "paused";
  const disabledInputs = moveType !== "start";

  const totalDistance = finalPosition - startPosition;
  const zoom = 300 / (1 + Math.log10(Math.max(0, totalDistance) + 8));

  // sem duração válida (ex.: velocidade zero), o gráfico usa um eixo de 1 s
  const chartTime = Number.isFinite(duration) && duration > 0 ? duration : 1;

  // valores do instante atual (o MRU é um MUV com aceleração zero)
  const currentPosition = calculateMUVPosition(
    initialPosition,
    speed,
    acceleration,
    timePassing,
  );
  const currentSpeed = calculateMUVSpeed(speed, acceleration, timePassing);

  // de onde Aline saiu e para que lado ela olha enquanto é arrastada
  const dragStartRef = useRef(initialPosition);
  const [dragFacing, setDragFacing] = useState<Facing>("right");

  const { isDragging, dragProps } = useDrag({
    disabled: disabledInputs,
    onStart() {
      dragStartRef.current = initialPosition;
      startEdit();
    },
    onMove(distanceX) {
      if (!screenRef.current || !imageRef.current || totalDistance <= 0) return;

      const position = getDraggedPosition({
        from: dragStartRef.current,
        distancePx: distanceX,
        pixelsPerMeter: getPixelsPerMeter(
          startPosition,
          finalPosition,
          screenRef.current.clientWidth,
          imageRef.current.offsetWidth,
        ),
        min: startPosition,
        max: finalPosition,
      });
      if (position === initialPosition) return;

      setDragFacing(position < initialPosition ? "left" : "right");
      editTrack("initialPosition", position);
    },
  });

  const controls = (
    <SimControls
      moveType={moveType}
      canStart={error === ""}
      compact={isMUV}
      onStart={startAnimation}
      onPause={pauseAnimation}
      onContinue={continueAnimation}
      onReset={resetAnimation}
    />
  );

  return (
    <div className="w-full h-dvh bg-[#0D1117] overflow-x-hidden">
      <div className="flex flex-col lg:grid lg:grid-cols-1 lg:grid-rows-2 lg:h-full">
        <div className="flex flex-col justify-center items-center h-72 shrink-0 lg:h-auto">
          <div className="h-[90%] w-[95%] border-black border-4 border-bs-gray-600 border-s-gray-600 flex items-center justify-center relative [container-type:size]">
            {/* <h3 className="text-white bg-blue-800 size-full">AlineSim$~ Connection Terminated ▋</h3> */}
            <div
              ref={screenRef}
              className="bg-[url('@assets/landscape.jpeg')] bg-cover bg-center size-full bg-repeat-x"
              style={{
                // a imagem é 2,5 vezes mais larga que alta: com essa largura mínima,
                // ela sempre cobre a altura toda da pista
                backgroundSize: `max(${zoom.toString()}%, 250cqh)`,
              }}
            >
              <div
                ref={imageRef}
                {...dragProps}
                title={
                  disabledInputs ? undefined : "Arraste para mudar a posição"
                }
                className={
                  "group absolute left-0 bottom-10 touch-pan-y" +
                  (disabledInputs
                    ? ""
                    : " cursor-grab hover:brightness-110 active:cursor-grabbing active:brightness-125")
                }
              >
                {!disabledInputs && (
                  <MdSwapHoriz className="absolute -top-5 left-1/2 size-6 -translate-x-1/2 rounded-full bg-blue-700 p-0.5 text-white group-hover:bg-blue-500 group-active:bg-blue-950" />
                )}
                <AlineSprite
                  pose={isRunning || isDragging ? "run" : "idle"}
                  frame={
                    isDragging
                      ? getDragFrame(initialPosition, totalDistance)
                      : getRunFrame(speed, acceleration, timePassing)
                  }
                  facing={
                    isDragging
                      ? dragFacing
                      : getFacing(speed, acceleration, timePassing)
                  }
                />
              </div>

              <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center gap-2">
                <SimReadout
                  items={[
                    {
                      label: "Tempo",
                      value: `${formatReadout(timePassing, 3)} s`,
                    },
                    {
                      label: "Posição",
                      value: `${formatReadout(currentPosition)} m`,
                    },
                    {
                      label: "Velocidade",
                      value: `${formatReadout(currentSpeed)} m/s`,
                    },
                  ]}
                />
                {isMUV && error && (
                  <div className="max-w-[90%]">
                    <SimWarning message={error} />
                  </div>
                )}
              </div>

              <div className="absolute bottom-0 inset-x-0 flex items-end justify-between">
                <p className="text-white bg-blue-800 px-2">
                  Início ({formatNumber(startPosition)} m)
                </p>
                {isMUV && controls}
                <p className="text-white bg-blue-800 px-2">
                  Fim ({formatNumber(finalPosition)} m)
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-center min-h-0">
          <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-1 gap-3 lg:gap-1 h-full w-[95%] py-1">
            <div className="bg-black border-2 border-white rounded-xl p-2 text-white flex flex-col gap-2 w-full lg:overflow-y-auto">
              <h2 className="font-semibold text-sm text-center">
                Partícula Aline - Configurações
              </h2>

              {isMUV && setAcceleration ? (
                <div className="grid grid-cols-2 gap-3">
                  <SliderControl
                    label="Velocidade Inicial (m/s)"
                    value={speed}
                    onChange={setSpeed}
                    min={-100}
                    max={100}
                    step={5}
                    disabled={disabledInputs}
                  />

                  <SliderControl
                    label="Aceleração (m/s²)"
                    value={acceleration}
                    onChange={setAcceleration}
                    min={-10}
                    max={10}
                    step={1}
                    disabled={disabledInputs}
                  />
                </div>
              ) : (
                <SliderControl
                  label="Velocidade (m/s)"
                  value={speed}
                  onChange={setSpeed}
                  min={-100}
                  max={100}
                  step={5}
                  disabled={disabledInputs}
                />
              )}

              <hr />

              <SliderControl
                label="Posição de Aline (m)"
                value={initialPosition}
                onChange={(value) => {
                  editTrack("initialPosition", value);
                }}
                onEditStart={startEdit}
                // a barra alcança a pista toda, mesmo quando ela é maior que o normal
                min={Math.min(-50, Math.floor(startPosition / 5) * 5)}
                max={Math.max(50, Math.ceil(finalPosition / 5) * 5)}
                step={5}
                disabled={disabledInputs}
              />

              <hr />

              <SliderControl
                label="Início da pista (m)"
                value={startPosition}
                onChange={(value) => {
                  editTrack("startPosition", value);
                }}
                onEditStart={startEdit}
                min={-50}
                max={0}
                step={5}
                disabled={disabledInputs}
              />

              <hr />

              <SliderControl
                label="Fim da pista (m)"
                value={finalPosition}
                onChange={(value) => {
                  editTrack("finalPosition", value);
                }}
                onEditStart={startEdit}
                min={0}
                max={50}
                step={5}
                disabled={disabledInputs}
              />
            </div>

            {/* no celular, os botões do MRU ficam logo abaixo da pista */}
            <div
              className={
                "bg-black flex flex-col rounded-xl justify-center gap-3 items-center border-white border-2 text-white min-w-0" +
                (isMUV ? "" : " max-lg:order-first")
              }
            >
              {velocityGraphData ? (
                <SpeedTimeChart
                  title={`V(t) = ${formatPolynomial([speed, acceleration])}`}
                  data={velocityGraphData}
                  maxTime={chartTime}
                  minSpeed={minSpeed}
                  maxSpeed={maxSpeed}
                />
              ) : (
                <div className="flex w-full flex-col items-center gap-3 py-3">
                  {error && (
                    <div className="w-[80%]">
                      <SimWarning message={error} />
                    </div>
                  )}
                  {controls}
                </div>
              )}
            </div>

            <div className="bg-black rounded-xl flex items-center justify-center border-white border-2 text-white min-w-0">
              <PositionTimeChart
                title={`S(t) = ${formatPolynomial([initialPosition, speed, acceleration / 2])}`}
                data={graphData}
                maxTime={chartTime}
                minDistance={startPosition}
                maxDistance={finalPosition}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
