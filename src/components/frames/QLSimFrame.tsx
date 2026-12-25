import { useRef, type RefObject } from "react";
import { MdSwapVert } from "react-icons/md";

import { PositionTimeChart } from "@charts/PositionTimeChart";
import { getTicks } from "@charts/scale";
import { SpeedTimeChart } from "@charts/SpeedTimeChart";

import { useDrag } from "@hooks/useDrag";

import { BODIES, CUSTOM, type Place } from "@ql/bodies";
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
  finalHeight: number; // o chão ou, com gravidade negativa, o topo da cena
  sceneHeight: number; // altura do topo da cena
  startEdit: () => void;
  changeHeight: (height: number) => void;
  dragHeight: (height: number) => void;
  finishDrag: () => void;

  gravity: number;
  editGravity: (gravity: number) => void;

  place: Place;
  changePlace: (id: string) => void;

  timePassing: number; // na subida, continua contando até Aline sair da tela
  shownTime: number; // o dos números e gráficos, que para no topo da cena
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
  finalHeight,
  sceneHeight,
  startEdit,
  changeHeight,
  dragHeight,
  finishDrag,
  gravity,
  editGravity,
  place,
  changePlace,
  timePassing,
  shownTime,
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
  const isMoving = moveType === "moving" || moveType === "paused";

  // com gravidade negativa, Aline sobe e, passando do topo da cena, sai da tela
  const isRising = gravity < 0;
  const isLeaving = isRising && moveType === "end";

  const currentHeight = calculateQLHeight(initialHeight, gravity, shownTime);
  const currentSpeed = calculateQLSpeed(gravity, shownTime);

  // com valores inválidos, os gráficos usam eixos de 1 s, 1 m e 1 m/s
  const chartTime = error ? 1 : duration;
  const chartHeight = Math.max(initialHeight, finalHeight) || 1;
  const finalSpeed = error ? 1 : calculateQLSpeed(gravity, duration);

  // quanto mais baixa a cena, mais perto a câmera fica do chão (de 2x até 1x)
  const zoom = Math.max(1, 2 / (1 + sceneHeight / 100));

  // distância de uma altura até o topo da cena, em % (o chão é 100%)
  const getTop = (height: number) =>
    100 * (1 - Math.min(1, Math.max(0, height / sceneHeight)));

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
          min: isRising ? 0 : sceneHeight / 100,
          max: sceneHeight,
        }),
      );
    },
    onEnd: finishDrag,
  });

  // quando a cena muda de escala, Aline e a ponte deslizam até o lugar novo
  const canSlide = moveType === "start" && !isDragging;

  // no ar, ela cai rindo ou sobe assustada
  const isInTheAir = isMoving || isDragging || isLeaving;
  const airPose = isRising ? "rise" : "fall";

  // o alçapão só abre para Aline cair
  const isTrapdoorOpen = moveType !== "start" && !isRising;

  return (
    <div className="w-full h-dvh bg-[#0D1117] overflow-x-hidden">
      <div className="flex flex-col lg:grid lg:grid-cols-2 lg:grid-rows-1 lg:h-full">
        <div className="flex items-center justify-center h-[min(32rem,92dvh)] shrink-0 lg:h-auto">
          {/* sidescreen */}
          <div className="h-[95%] w-[95%] max-w-md lg:w-[85%] lg:max-w-none border-black border-4 border-bs-gray-600 border-s-gray-600 relative overflow-hidden">
            <div
              className="absolute inset-0 bg-cover bg-bottom origin-bottom transition-transform duration-300"
              style={{
                backgroundImage: `url("${place.background}")`,
                transform: `scale(${zoom.toString()})`,
              }}
            />

            {/* área do movimento: vai do topo da cena até o chão do cenário */}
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
                      (isTrapdoorOpen ? " rotate-90" : "")
                    }
                  />
                  <div
                    className={
                      "w-10 lg:w-14 origin-top-right transition-transform" +
                      (isTrapdoorOpen ? " -rotate-90" : "")
                    }
                  />
                  <div className="flex-1" />
                </div>

                {/* régua de altura, com contorno para aparecer também no fundo branco */}
                <div className="absolute right-0 inset-y-0 w-0.5 bg-white ring-1 ring-black/70">
                  {getTicks(0, sceneHeight).map((mark) => (
                    <div
                      key={mark}
                      className="absolute right-0 flex items-center gap-1 -translate-y-1/2"
                      style={{ top: `${getTop(mark).toString()}%` }}
                    >
                      <span className="bg-black/70 px-1 text-xs text-white whitespace-nowrap tabular-nums">
                        {formatTick(mark)} m
                      </span>
                      <span className="h-0.5 w-3 bg-white ring-1 ring-black/70" />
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
                  pose={isInTheAir ? airPose : "idle"}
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
                    value: `${formatReadout(shownTime, 3)} s`,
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

            {isLeaving && (
              <p
                role="status"
                className="absolute inset-x-0 top-1/2 mx-auto w-[min(17rem,58%)] -translate-y-1/2 rounded bg-black/80 px-3 py-2 text-center text-xs sm:text-sm text-white transition-opacity duration-500 starting:opacity-0"
              >
                <strong className="block">Por que Aline sai da tela?</strong>
                Não há teto nem ar para frear a subida: ela continua, cada vez
                mais rápido. Os números param em {formatNumber(sceneHeight)}
                &nbsp;m, o limite dos gráficos.
              </p>
            )}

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
                  value={place.id}
                  disabled={disabledInputs}
                  onChange={(e) => {
                    changePlace(e.target.value);
                  }}
                >
                  {BODIES.map(({ id, name, gravity: bodyGravity }) => (
                    <option key={id} value={id}>
                      {name} ({formatNumber(bodyGravity)} m/s²)
                    </option>
                  ))}
                  <option value={CUSTOM.id}>{CUSTOM.name}</option>
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <SliderControl
                  label="Altura inicial (m)"
                  min={isRising ? 0 : 1}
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
                  min={-30}
                  max={30}
                  step={0.1}
                  value={gravity}
                  onChange={editGravity}
                  onEditStart={startEdit}
                  disabled={disabledInputs}
                />
              </div>

              {error ? (
                <SimWarning message={error} />
              ) : (
                <p className="text-xs text-zinc-400 text-center">
                  {isRising
                    ? "Subida ideal, sem resistência do ar. A velocidade é negativa porque aponta para cima."
                    : `Queda ideal, sem resistência do ar. ${place.note ?? ""}`}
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
                  minSpeed={Math.min(0, finalSpeed)}
                  maxSpeed={Math.max(0, finalSpeed)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
