interface ResultCardProps {
  id: string;
  label: string;
  value: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function ResultCard({ id, label, value, isSelected, onSelect }: ResultCardProps) {
  return (
    <button
      className={`result-card ${isSelected ? "result-card-selected" : ""}`}
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={isSelected}
    >
      <span>{label}</span>
      <strong>{value}</strong>
    </button>
  );
}
