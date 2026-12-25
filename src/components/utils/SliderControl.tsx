import { useEffect, useState } from "react";

type SliderControlProps = {
  label: string;
  value: number;
  min?: number;
  max?: number;
  inputMax?: number; // limite do campo de texto, se for maior que o da barra
  step?: number;
  onChange: (value: number) => void;
  disabled: boolean;
};

export function SliderControl({
  label,
  value,
  min = 0,
  max = 100,
  inputMax = max,
  step = 1,
  onChange,
  disabled,
}: SliderControlProps) {
  const [showValue, setShowValue] = useState(value.toString());

  const handleInput = () => {
    if (showValue == "") {
      setShowValue(value.toString());
      return;
    }

    const num = Number(showValue);

    if (Number.isNaN(num)) {
      setShowValue(value.toString());
      return;
    }

    const inputNumber = Math.min(inputMax, Math.max(min, num));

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
          onChange={(e) => {
            onChange(Number(e.target.value));
          }}
          className="w-full"
        />

        <div className="grid grid-cols-[1fr_auto] items-center">
          <span className="text-xs">{label}</span>

          <div className="bg-zinc-700 rounded text-xs w-20 text-center">
            <input
              type="number"
              aria-label={label}
              // o teclado numérico do celular não tem o sinal de menos
              inputMode={min < 0 ? undefined : "decimal"}
              min={min}
              max={inputMax}
              step="any"
              value={showValue}
              disabled={disabled}
              onBlur={handleInput}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleInput();
                  e.currentTarget.blur();
                }
              }}
              onChange={(e) => {
                const text = e.target.value;
                setShowValue(text);

                // número incompleto ou fora do limite: só é ajustado ao sair do campo
                const number = Number(text);
                if (text === "" || number < min || number > inputMax) return;

                onChange(number);
              }}
              className="px-2 py-1 rounded w-20"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
