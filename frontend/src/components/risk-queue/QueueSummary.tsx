export function QueueSummary({
  groups,
  selected,
  onSelect,
}: {
  groups: ReadonlyMap<string, number>;
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="risk-summary-grid" role="group" aria-label="Estudantes na fila por urgência">
      {[...groups].map(([label, count]) => (
        <button
          key={label}
          type="button"
          className={`risk-summary ${selected === label ? "selected" : ""}`}
          aria-pressed={selected === label}
          onClick={() => onSelect(selected === label ? "" : label)}
        >
          <div>
            <div>
              <strong>{count.toLocaleString("pt-BR")}</strong>
              <span>{label}</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
