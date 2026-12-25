import type { useAnimation } from "@animation";

import { calculateQLHeight } from "@ql/formulas";

type AnimationController = ReturnType<typeof useAnimation>;

type StartAnimationProps = {
  animation: AnimationController;
  duration: number;
  initialHeight: number;
  finalHeight: number;
  gravity: number;
  initialProgress?: number;
  setTimePassing: (time: number) => void;
  onHeightChange: (height: number) => void;
  onFinish: () => void;
  progressRef: React.RefObject<number>;
};

export function startQLAnimation({
  animation,
  duration,
  initialHeight,
  finalHeight,
  gravity,
  initialProgress = 0,
  progressRef,
  setTimePassing,
  onHeightChange,
  onFinish,
}: StartAnimationProps) {
  animation.start({
    duration,
    initialProgress,
    onFrame(elapsedSeconds, progress) {
      progressRef.current = progress;
      setTimePassing(elapsedSeconds);
      onHeightChange(calculateQLHeight(initialHeight, gravity, elapsedSeconds));
    },
    onFinish() {
      onHeightChange(finalHeight);
      onFinish();
    },
  });
}

type LeaveSceneProps = {
  animation: AnimationController;
  duration: number;
  exitDuration: number; // contada desde o início do movimento
  initialHeight: number;
  gravity: number;
  setTimePassing: (time: number) => void;
  onHeightChange: (height: number) => void;
};

// passando do topo da cena, nada freia Aline: ela continua na mesma conta e sai da tela
export function leaveScene({
  animation,
  duration,
  exitDuration,
  initialHeight,
  gravity,
  setTimePassing,
  onHeightChange,
}: LeaveSceneProps) {
  animation.start({
    duration: exitDuration,
    initialProgress: duration / exitDuration,
    onFrame(elapsedSeconds) {
      setTimePassing(elapsedSeconds);
      onHeightChange(calculateQLHeight(initialHeight, gravity, elapsedSeconds));
    },
  });
}

export function pauseQLAnimation(animation: AnimationController) {
  animation.reset();
}

type ResetAnimationProps = {
  animation: AnimationController;
  progressRef: React.RefObject<number>;
  setTimePassing: (time: number) => void;
  onResetHeight: () => void;
};

export function resetQLAnimation({
  animation,
  progressRef,
  setTimePassing,
  onResetHeight,
}: ResetAnimationProps) {
  animation.reset();
  progressRef.current = 0;
  setTimePassing(0);
  onResetHeight();
}
