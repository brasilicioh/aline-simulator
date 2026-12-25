import type { RefObject } from "react";

import { PositionTimeChart } from "@charts/PositionTimeChart";
import { SpeedTimeChart } from "@charts/SpeedTimeChart";

import { calculateMUVPosition, calculateMUVSpeed } from "@muv/formulas";

import { AlineSprite } from "@sprites/AlineSprite";
import { getFacing, getRunFrame } from "@sprites/motion";

import type { MoveStatus } from "../../simulations/types";

import { formatNumber, formatPolynomial } from "@utils/format";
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

  startPosition: number;
  setStartPosition: (startPosition: number) => void;

  initialPosition: number;
  setInitialPosition: (initialPosition: number) => void;

  finalPosition: number;
  setFinalPosition: (finalPosition: number) => void;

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
  setStartPosition,
  initialPosition,
  setInitialPosition,
  finalPosition,
  setFinalPosition,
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
  const zoom = 300 / (1 + Math.log10(totalDistance + 8));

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
          <div className="h-[90%] w-[95%] border-black border-4 border-bs-gray-600 border-s-gray-600 flex items-center justify-center relative">
            {/* <h3 className="text-white bg-blue-800 size-full">AlineSim$~ Connection Terminated ▋</h3> */}
            <div
              ref={screenRef}
              className="bg-[url('@assets/landscape.jpeg')] bg-cover bg-center size-full bg-repeat-x"
              style={{
                backgroundSize: `max(${zoom.toString()}%, 40rem)`,
              }}
            >
              <div ref={imageRef} className="absolute left-0 bottom-10">
                <AlineSprite
                  pose={isRunning ? "run" : "idle"}
                  frame={getRunFrame(speed, acceleration, timePassing)}
                  facing={getFacing(speed, acceleration, timePassing)}
                />
              </div>

              <div className="absolute inset-x-0 top-0 flex flex-col items-center gap-2">
                <SimReadout
                  items={[
                    {
                      label: "Tempo",
                      value: `${formatNumber(timePassing, 3, 3)} s`,
                    },
                    {
                      label: "Posição",
                      value: `${formatNumber(currentPosition, 2, 2)} m`,
                    },
                    {
                      label: "Velocidade",
                      value: `${formatNumber(currentSpeed, 2, 2)} m/s`,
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
                onChange={setInitialPosition}
                min={-50}
                max={50}
                step={5}
                disabled={disabledInputs}
              />

              <hr />

              <SliderControl
                label="Início da pista (m)"
                value={startPosition}
                onChange={setStartPosition}
                min={-50}
                max={0}
                step={5}
                disabled={disabledInputs}
              />

              <hr />

              <SliderControl
                label="Fim da pista (m)"
                value={finalPosition}
                onChange={setFinalPosition}
                min={0}
                max={50}
                step={5}
                disabled={disabledInputs}
              />
            </div>

            <div className="bg-black flex flex-col rounded-xl justify-center gap-3 items-center border-white border-2 text-white min-w-0">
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
