import { useEffect, useState } from "react";

// teto alto, só para o número caber na tela e as contas não estourarem
const MAX_VALUE = 1_000_000;

type SliderControlProps = {
  label: string;
  value: number;
  // limites e passo só da barra: no campo de texto, qualquer número vale
  min?: number;
  max?: number;
  step?: number;
  onlyPositive?: boolean; // mostra o teclado numérico, sem o sinal de menos, no celular
  onChange: (value: number) => void;
  onEditStart?: () => void;
  disabled: boolean;
};

export function SliderControl({
  label,
  value,
  min = 0,
  max = 100,
  step = 1,
  onlyPositive = false,
  onChange,
  onEditStart,
  disabled,
}: SliderControlProps) {
  const [showValue, setShowValue] = useState(value.toString());

  const handleInput = () => {
    const num = Number(showValue);

    // campo vazio ou incompleto: volta para o último valor
    if (showValue === "" || Number.isNaN(num)) {
      setShowValue(value.toString());
      return;
    }

    const inputNumber = Math.min(MAX_VALUE, Math.max(-MAX_VALUE, num));

    onChange(inputNumber);
    setShowValue(inputNumber.toString());
  };

  useEffect(() => {
    const setValue = () => {
      // "2,50" e "2,5" são o mesmo número: não apaga o que está sendo digitado
      setShowValue((current) =>
        current !== "" && Number(current) === value
          ? current
          : value.toString(),
      );
    };

    setValue();
  }, [value]);

  return (
    <div title={disabled ? "Volte a animação para editar valores" : undefined}>
      <div
        className={
          "grid grid-rows-[auto_auto] gap-1" +
          (disabled ? " pointer-events-none" : "")
        }
      >
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onFocus={onEditStart}
          onPointerDown={onEditStart}
          onChange={(e) => {
            onChange(Number(e.target.value));
          }}
          className="w-full cursor-pointer accent-blue-600 hover:brightness-150 active:brightness-75"
        />

        <div className="grid grid-cols-[1fr_auto] items-center">
          <span className="text-xs">{label}</span>

          <input
            type="number"
            aria-label={label}
            inputMode={onlyPositive ? "decimal" : undefined}
            step="any"
            value={showValue}
            disabled={disabled}
            onFocus={onEditStart}
            onBlur={handleInput}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            onChange={(e) => {
              const text = e.target.value;
              setShowValue(text);

              // número incompleto, como "-", ou grande demais: espera sair do campo
              if (text === "" || Math.abs(Number(text)) > MAX_VALUE) return;

              onChange(Number(text));
            }}
            className="w-20 rounded bg-zinc-700 px-2 py-1 text-xs hover:bg-zinc-600 focus:bg-zinc-800 focus:outline-2 focus:outline-blue-500 disabled:opacity-60"
          />
        </div>
      </div>
    </div>
  );
}
