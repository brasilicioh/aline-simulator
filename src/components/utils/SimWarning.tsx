type Props = {
  message: string;
};

// explica por que a simulação não pode começar
export function SimWarning({ message }: Props) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-amber-400 bg-black/85 px-3 py-2 text-center text-sm text-amber-300"
    >
      {message}
    </p>
  );
}
