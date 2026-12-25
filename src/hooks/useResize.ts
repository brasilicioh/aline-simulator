import { useEffect, useRef, type RefObject } from "react";

// avisa sempre que o elemento muda de tamanho
export function useResize(
  elementRef: RefObject<HTMLElement | null>,
  onResize: () => void,
) {
  // guarda a versão mais recente da função sem recriar o observador
  const onResizeRef = useRef(onResize);

  useEffect(() => {
    onResizeRef.current = onResize;
  });

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new ResizeObserver(() => {
      onResizeRef.current();
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [elementRef]);
}
