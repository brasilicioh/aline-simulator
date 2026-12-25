import { useRef, type RefObject } from "react";
import { MdSwapVert } from "react-icons/md";

import { PositionTimeChart } from "@charts/PositionTimeChart";
import { getTicks } from "@charts/scale";
import { SpeedTimeChart } from "@charts/SpeedTimeChart";

import { useDrag } from "@hooks/useDrag";

import { BODIES, type Body } from "@ql/bodies";
import { calculateQLHeight, calculateQLSpeed } from "@ql/formulas";

import type { MoveStatus } from "../../simulations/types";
import { getDraggedPosition, getPixelsPerMeter } from "../../simulations/utils";

import { AlineSprite } from "@sprites/AlineSprite";

import {
  formatNumber,
  formatPolynomial,
  formatReadout,
  formatTick,
} from "@utils/format";
import { SimControls } from "@utils/SimControls";
import { SimReadout } from "@utils/SimReadout";
import { SimWarning } from "@utils/SimWarning";
import { SliderControl } from "@utils/SliderControl";

const FALL_FPS = 10;

interface SimProps {
  //common data from the prop drilling
  initialHeight: number;
  sceneHeight: number; // altura do topo da cena
  startEdit: () => void;
  changeHeight: (height: number) => void;
  dragHeight: (height: number) => void;
  finishDrag: () => void;

  gravity: number;
  setGravity: (gravity: number) => void;

  body: Body;
  changeBody: (id: string) => void;

  timePassing: number;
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
  heightGraphData: { time: number; space: number }[];
  speedGraphData: { time: number; speed: number }[];
  duration: number;

  // motivo que impede a simulação de iniciar (vazio quando está tudo certo)
  error: string;
}

export function QLSimFrame({
  initialHeight,
  sceneHeight,
  startEdit,
  changeHeight,
  dragHeight,
  finishDrag,
  gravity,
  setGravity,
  body,
  changeBody,
  timePassing,
  moveType,

  screenRef,
  imageRef,

  startAnimation,
  pauseAnimation,
  continueAnimation,
  resetAnimation,

  heightGraphData,
  speedGraphData,
  duration,

  error,
}: SimProps) {
  const disabledInputs = moveType !== "start";
  const isFalling = moveType === "moving" || moveType === "paused";

  const currentHeight = calculateQLHeight(initialHeight, gravity, timePassing);
  const currentSpeed = calculateQLSpeed(gravity, timePassing);

  // com valores inválidos, os gráficos usam eixos de 1 s, 1 m e 1 m/s
  const chartTime = error ? 1 : duration;
  const chartHeight = initialHeight > 0 ? initialHeight : 1;
  const chartSpeed = error ? 1 : calculateQLSpeed(gravity, duration);

  // quanto mais baixa a cena, mais perto a câmera fica do chão (de 2x até 1x)
  const zoom = Math.max(1, 2 / (1 + sceneHeight / 100));

  // distância de uma altura até o topo da cena, em % (o chão é 100%)
  const getTop = (height: number) =>
    100 * (1 - Math.min(1, Math.max(0, height / sceneHeight)));

  // mexeu na gravidade à mão: não é mais a do astro escolhido
  const isCustomGravity = gravity !== body.gravity;

  // altura em que Aline estava ao começar a ser arrastada
  const dragStartRef = useRef(initialHeight);

  const { isDragging, dragProps } = useDrag({
    disabled: disabledInputs,
    onStart() {
      dragStartRef.current = Math.max(0, initialHeight);
      startEdit();
    },
    onMove(_, distanceY) {
      if (!screenRef.current || !imageRef.current) return;

      dragHeight(
        getDraggedPosition({
          from: dragStartRef.current,
          // na tela, os pixels crescem para baixo; a altura, para cima
          distancePx: -distanceY,
          pixelsPerMeter: getPixelsPerMeter(
            0,
            sceneHeight,
            screenRef.current.clientHeight,
            imageRef.current.offsetHeight,
          ),
          min: sceneHeight / 100,
          max: sceneHeight,
        }),
      );
    },
    onEnd: finishDrag,
  });

  // quando a cena muda de escala, Aline e a ponte deslizam até o lugar novo
  const canSlide = moveType === "start" && !isDragging;

  return (
    <div className="w-full h-dvh bg-[#0D1117] overflow-x-hidden">
      <div className="flex flex-col lg:grid lg:grid-cols-2 lg:grid-rows-1 lg:h-full">
        <div className="flex items-center justify-center h-[min(32rem,92dvh)] shrink-0 lg:h-auto">
          {/* sidescreen */}
          <div className="h-[95%] w-[95%] max-w-md lg:w-[85%] lg:max-w-none border-black border-4 border-bs-gray-600 border-s-gray-600 relative overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-bottom origin-bottom transition-transform duration-300"
              style={{
                backgroundImage: `url("${body.background}")`,
                transform: `scale(${zoom.toString()})`,
              }}
            />

            {/* área da queda: vai do topo da cena até o chão do cenário */}
            <div
              ref={screenRef}
              className="absolute inset-x-0 top-4 bottom-16 [--sprite-h:6rem] lg:[--sprite-h:8rem]"
            >
              {/* linha dos pés de Aline: do topo da cena até o chão */}
              <div className="absolute inset-x-0 top-(--sprite-h) bottom-0">
                {/* ponte com alçapão, que abre quando a queda começa */}
                <div
                  className={
                    "absolute inset-x-0 flex justify-center *:h-2 *:border-y-2 *:border-black *:bg-amber-800" +
                    (canSlide ? " transition-[top] duration-300" : "")
                  }
                  style={{ top: `${getTop(initialHeight).toString()}%` }}
                >
                  <div className="flex-1" />
                  <div
                    className={
                      "w-10 lg:w-14 origin-top-left transition-transform" +
                      (moveType === "start" ? "" : " rotate-90")
                    }
                  />
                  <div
                    className={
                      "w-10 lg:w-14 origin-top-right transition-transform" +
                      (moveType === "start" ? "" : " -rotate-90")
                    }
                  />
                  <div className="flex-1" />
                </div>

                {/* régua de altura */}
                <div className="absolute right-0 inset-y-0 w-0.5 bg-white">
                  {getTicks(0, sceneHeight).map((mark) => (
                    <div
                      key={mark}
                      className="absolute right-0 flex items-center gap-1 -translate-y-1/2"
                      style={{ top: `${getTop(mark).toString()}%` }}
                    >
                      <span className="bg-black/70 px-1 text-xs text-white whitespace-nowrap tabular-nums">
                        {formatTick(mark)} m
                      </span>
                      <span className="h-0.5 w-3 bg-white" />
                    </div>
                  ))}
                </div>

                {/* sombra, que escurece conforme Aline se aproxima do chão */}
                <div
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-14 lg:w-18 rounded-[50%] bg-black"
                  style={{ opacity: (0.6 * getTop(currentHeight)) / 100 }}
                />
              </div>

              <div
                ref={imageRef}
                {...dragProps}
                title={
                  disabledInputs ? undefined : "Arraste para mudar a altura"
                }
                className={
                  "group absolute top-0 left-1/2 -translate-x-1/2 touch-none" +
                  (canSlide ? " transition-transform duration-300" : "") +
                  (disabledInputs
                    ? ""
                    : " cursor-grab hover:brightness-110 active:cursor-grabbing active:brightness-125")
                }
              >
                {!disabledInputs && (
                  <MdSwapVert className="absolute top-1/2 -right-6 size-6 -translate-y-1/2 rounded-full bg-blue-700 p-0.5 text-white group-hover:bg-blue-500 group-active:bg-blue-950" />
                )}
                <AlineSprite
                  pose={isFalling || isDragging ? "fall" : "idle"}
                  frame={Math.floor(
                    isDragging ? getTop(initialHeight) : timePassing * FALL_FPS,
                  )}
                />
              </div>
            </div>

            <div className="pointer-events-none absolute left-0 top-0">
              <SimReadout
                vertical
                items={[
                  {
                    label: "Tempo",
                    value: `${formatReadout(timePassing, 3)} s`,
                  },
                  {
                    label: "Altura",
                    value: `${formatReadout(currentHeight)} m`,
                  },
                  {
                    label: "Velocidade",
                    value: `${formatReadout(currentSpeed)} m/s`,
                  },
                ]}
              />
            </div>

            <div className="absolute inset-x-0 bottom-0 flex justify-center">
              <SimControls
                compact
                canStart={error === ""}
                moveType={moveType}
                onStart={startAnimation}
                onPause={pauseAnimation}
                onContinue={continueAnimation}
                onReset={resetAnimation}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center min-h-0 py-1 lg:py-0">
          <div className="flex flex-col w-[95%] lg:h-[95%] gap-3">
            <div className="bg-black rounded-xl border-white border-2 text-white p-3 flex flex-col gap-3">
              <h2 className="font-semibold text-sm text-center">
                Partícula Aline - Configurações
              </h2>

              <label className="grid grid-cols-[auto_1fr] items-center gap-3 text-xs">
                Onde Aline vai cair
                <select
                  className="w-full h-9 cursor-pointer bg-zinc-700 rounded px-2 text-sm hover:bg-zinc-600 active:bg-zinc-800 disabled:pointer-events-none disabled:opacity-50"
                  value={isCustomGravity ? "custom" : body.id}
                  disabled={disabledInputs}
                  onChange={(e) => {
                    changeBody(e.target.value);
                  }}
                >
                  {isCustomGravity && (
                    <option value="custom">Gravidade personalizada</option>
                  )}
                  {BODIES.map(({ id, name, gravity: bodyGravity }) => (
                    <option key={id} value={id}>
                      {name} ({formatNumber(bodyGravity)} m/s²)
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <SliderControl
                  label="Altura inicial (m)"
                  min={1}
                  max={100}
                  step={1}
                  onlyPositive
                  value={initialHeight}
                  onChange={changeHeight}
                  onEditStart={startEdit}
                  disabled={disabledInputs}
                />
                <SliderControl
                  label="Gravidade (m/s²)"
                  min={0.1}
                  max={30}
                  step={0.1}
                  onlyPositive
                  value={gravity}
                  onChange={setGravity}
                  disabled={disabledInputs}
                />
              </div>

              {error ? (
                <SimWarning message={error} />
              ) : (
                <p className="text-xs text-zinc-400 text-center">
                  Queda ideal, sem resistência do ar.
                  {!isCustomGravity && body.note && ` ${body.note}`}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-1 lg:flex-1 lg:min-h-0 gap-3 *:min-w-0 *:rounded-xl *:border-2 *:border-white *:bg-black *:text-white">
              <div>
                <PositionTimeChart
                  title={`h(t) = ${formatPolynomial([initialHeight, 0, -gravity / 2])}`}
                  data={heightGraphData}
                  maxTime={chartTime}
                  minDistance={0}
                  maxDistance={chartHeight}
                  label="Altura"
                />
              </div>
              <div>
                <SpeedTimeChart
                  title={`V(t) = ${formatPolynomial([0, gravity])}`}
                  data={speedGraphData}
                  maxTime={chartTime}
                  minSpeed={0}
                  maxSpeed={chartSpeed}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
