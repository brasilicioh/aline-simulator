import type { useAnimation } from "@animation";

import { calculateQLHeight } from "@ql/formulas";

type AnimationController = ReturnType<typeof useAnimation>;

type StartAnimationProps = {
  animation: AnimationController;
  duration: number;
  initialHeight: number;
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
      onHeightChange(0);
      onFinish();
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
