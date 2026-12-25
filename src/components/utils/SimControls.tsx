import type { ReactNode } from "react";
import { FaPause, FaPlay } from "react-icons/fa";
import { IoHomeOutline } from "react-icons/io5";
import { MdOutlineReplay } from "react-icons/md";
import { useNavigate } from "react-router-dom";

import type { MoveStatus } from "../../simulations/types";

type ButtonProps = {
  label: string;
  icon: ReactNode;
  compact: boolean;
  disabled?: boolean;
  onClick: () => void;
};

function ControlButton({
  label,
  icon,
  compact,
  disabled = false,
  onClick,
}: ButtonProps) {
  return (
    <button
      type="button"
      // no modo compacto só aparece o ícone: o nome vai para o tooltip e para o leitor de tela
      title={compact ? label : undefined}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={
        "cursor-pointer text-white disabled:cursor-not-allowed disabled:opacity-40 " +
        (compact
          ? "flex w-10 justify-center bg-blue-700 p-2 hover:bg-blue-900 disabled:hover:bg-blue-700 [&_svg]:size-4"
          : "grid w-full grid-cols-[auto_1fr_auto] items-center rounded-2xl bg-[#484848] p-2 hover:bg-[#48484883] disabled:hover:bg-[#484848] sm:p-3 [&_svg]:size-6 sm:[&_svg]:size-8")
      }
    >
      {icon}
      {!compact && (
        <>
          <span className="text-center">{label}</span>
          <span className="size-6 sm:size-8" />
        </>
      )}
    </button>
  );
}

type Props = {
  moveType: MoveStatus;
  canStart: boolean;
  compact?: boolean; // só ícones, para ficar sobre a animação
  onStart: () => void;
  onPause: () => void;
  onContinue: () => void;
  onReset: () => void;
};

// botões de iniciar, pausar, continuar, reiniciar e voltar ao menu
export function SimControls({
  moveType,
  canStart,
  compact = false,
  onStart,
  onPause,
  onContinue,
  onReset,
}: Props) {
  const navigate = useNavigate();

  const play = <FaPlay />;
  const reset = {
    label: "Reiniciar Simulação",
    icon: <MdOutlineReplay />,
    onClick: onReset,
  };

  // o botão principal muda conforme o estado da simulação
  const main = {
    start: { label: "Iniciar Simulação", icon: play, onClick: onStart },
    moving: { label: "Pausar Simulação", icon: <FaPause />, onClick: onPause },
    paused: { label: "Continuar Simulação", icon: play, onClick: onContinue },
    end: reset,
  }[moveType];

  return (
    <div className={compact ? "flex" : "flex w-[80%] flex-col gap-3"}>
      <ControlButton
        {...main}
        compact={compact}
        disabled={moveType === "start" && !canStart}
      />
      {moveType === "paused" && <ControlButton {...reset} compact={compact} />}
      <ControlButton
        label="Voltar ao Menu"
        icon={<IoHomeOutline />}
        compact={compact}
        onClick={() => {
          void navigate("/");
        }}
      />
    </div>
  );
}
