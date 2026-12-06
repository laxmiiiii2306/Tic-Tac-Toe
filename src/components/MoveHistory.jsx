import { formatCellLabel } from '../utils/gameLogic';

export default function MoveHistory({ history, stepIndex, onSelectStep }) {
  return (
    <section className="history-panel" aria-label="Move History">
      <div className="history-header">
        <span className="history-title">Move Timeline</span>
        {stepIndex < history.length - 1 && (
          <button
            type="button"
            className="btn-inline-jump"
            onClick={() => onSelectStep(history.length - 1)}
          >
            Jump to Live →
          </button>
        )}
      </div>

      <div className="history-list">
        {history.map((entry, idx) => {
          const isActive = idx === stepIndex;
          const label =
            idx === 0
              ? 'Start'
              : `#${idx} ${entry.movedBy} · ${formatCellLabel(entry.lastMove)}`;

          return (
            <button
              key={idx}
              type="button"
              className={`history-chip ${isActive ? 'is-active' : ''} ${
                entry.movedBy ? `chip-${entry.movedBy.toLowerCase()}` : ''
              }`}
              onClick={() => onSelectStep(idx)}
              aria-current={isActive ? 'step' : undefined}
            >
              {label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
