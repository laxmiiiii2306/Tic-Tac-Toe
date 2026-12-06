export default function MarkIcon({ player, ghost = false, className = '' }) {
  if (player === 'X') {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`mark-svg mark-x ${ghost ? 'is-ghost' : 'is-placed'} ${className}`}
        aria-hidden="true"
      >
        <line className="mark-stroke stroke-1" x1="24" y1="24" x2="76" y2="76" />
        <line className="mark-stroke stroke-2" x1="76" y1="24" x2="24" y2="76" />
      </svg>
    );
  }

  if (player === 'O') {
    return (
      <svg
        viewBox="0 0 100 100"
        className={`mark-svg mark-o ${ghost ? 'is-ghost' : 'is-placed'} ${className}`}
        aria-hidden="true"
      >
        <circle className="mark-stroke circle-stroke" cx="50" cy="50" r="27" />
      </svg>
    );
  }

  return null;
}
