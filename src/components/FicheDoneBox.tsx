interface Props {
  done: boolean;
  title: string;
  onToggle: () => void;
}

/** Checkbox "fiche faite", 44 px touch target. */
export function FicheDoneBox({ done, title, onToggle }: Props) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={`Fiche faite : ${title}`}
      title={done ? 'Fiche faite' : 'Marquer comme faite'}
      className="done-box"
      onClick={onToggle}
    >
      <span className="done-box-mark" aria-hidden="true">{done ? '✓' : ''}</span>
    </button>
  );
}
