import idle from "@assets/sprites/aline-idle.png";
import run from "@assets/sprites/aline-run.png";
import fall from "@assets/sprites/aline-fall.png";
import rise from "@assets/sprites/aline-rise.png";

import type { Facing } from "@sprites/motion";

export type AlinePose = "idle" | "run" | "fall" | "rise";

// cada folha tem quadros de 48x64 px lado a lado
const SHEETS: Record<AlinePose, { image: string; frames: number }> = {
  idle: { image: idle, frames: 3 },
  run: { image: run, frames: 8 },
  fall: { image: fall, frames: 4 },
  rise: { image: rise, frames: 4 },
};

type Props = {
  pose: AlinePose;
  frame?: number; // ignorado em "idle", que é animado via CSS
  facing?: Facing;
};

export function AlineSprite({ pose, frame = 0, facing = "right" }: Props) {
  const { image, frames } = SHEETS[pose];
  const isIdle = pose === "idle";
  const position = isIdle ? 0 : ((frame % frames) / (frames - 1)) * 100;

  return (
    <div
      role="img"
      aria-label="Aline"
      className={
        "w-18 h-24 lg:w-24 lg:h-32 bg-no-repeat select-none [image-rendering:pixelated]" +
        (isIdle
          ? " animate-[aline-idle_4s_step-end_infinite] motion-reduce:animate-none"
          : "")
      }
      style={{
        backgroundImage: `url(${image})`,
        backgroundSize: `${(frames * 100).toString()}% 100%`,
        backgroundPositionX: `${position.toString()}%`,
        transform: facing === "left" ? "scaleX(-1)" : undefined,
      }}
    />
  );
}
