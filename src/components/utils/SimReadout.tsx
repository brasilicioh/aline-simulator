type Props = {
  items: { label: string; value: string }[];
  vertical?: boolean;
};

// valores do instante atual, mostrados sobre a animação
export function SimReadout({ items, vertical = false }: Props) {
  return (
    <dl
      className={
        "flex bg-blue-800 px-2 py-1 text-white" +
        (vertical ? " flex-col gap-1" : " justify-center gap-2 text-center")
      }
    >
      {items.map(({ label, value }) => (
        <div key={label} className="min-w-20 lg:min-w-24">
          <dt className="text-xs text-blue-200">{label}</dt>
          <dd className="text-sm font-semibold whitespace-nowrap tabular-nums lg:text-base">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
