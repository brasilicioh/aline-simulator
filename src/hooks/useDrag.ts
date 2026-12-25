import { useRef, useState, type PointerEvent } from "react";

type Props = {
  disabled: boolean;
  onStart: () => void;
  // quantos pixels o ponteiro andou desde o início
  onMove: (distanceX: number, distanceY: number) => void;
  onEnd?: () => void;
};

// arrasta um elemento com o mouse, o dedo ou a caneta
export function useDrag({ disabled, onStart, onMove, onEnd }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const originRef = useRef({ x: 0, y: 0 });

  const stop = () => {
    if (!isDragging) return;
    setIsDragging(false);
    onEnd?.();
  };

  const dragProps = {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      // só o primeiro dedo ou o botão esquerdo do mouse
      if (disabled || !event.isPrimary || event.button !== 0) return;

      // o movimento continua chegando mesmo se o ponteiro sair do elemento
      event.currentTarget.setPointerCapture(event.pointerId);
      originRef.current = { x: event.clientX, y: event.clientY };
      setIsDragging(true);
      onStart();
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      if (!isDragging || disabled) return;
      onMove(
        event.clientX - originRef.current.x,
        event.clientY - originRef.current.y,
      );
    },
    onPointerUp: stop,
    onPointerCancel: stop,
  };

  return { isDragging, dragProps };
}
