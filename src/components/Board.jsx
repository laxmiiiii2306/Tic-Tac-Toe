import MarkIcon from './MarkIcon';

export default function Board({
  board,
  currentPlayer,
  evaluation,
  lastMoveIndex,
  isInteractive,
  showKeyHints,
  onCellClick,
}) {
  const { status, line, lineCoords } = evaluation;
  const winningSet = new Set(line || []);

  return (
    <div
      className={`board-wrapper ${status === 'tie' ? 'is-tie' : ''} ${
        status === 'won' ? 'is-won' : ''
      }`}
    >
      <div className="board-grid" role="grid" aria-label="Tic-Tac-Toe Board">
        {board.map((value, idx) => {
          const isWinningCell = winningSet.has(idx);
          const isLastMove = lastMoveIndex === idx && value !== null;
          const canClick = isInteractive && value === null && status === 'playing';
          const row = Math.floor(idx / 3) + 1;
          const col = (idx % 3) + 1;

          return (
            <button
              key={idx}
              type="button"
              role="gridcell"
              className={[
                'board-cell',
                value ? `has-${value.toLowerCase()}` : 'is-empty',
                isWinningCell ? 'is-winning' : '',
                status === 'tie' ? 'is-tie-cell' : '',
                isLastMove ? 'is-last-move' : '',
                canClick ? 'is-clickable' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={!canClick}
              onClick={() => onCellClick(idx)}
              aria-label={`Row ${row} Column ${col}, ${value ? `marked ${value}` : 'empty'}`}
            >
              {value ? (
                <MarkIcon player={value} />
              ) : (
                canClick && (
                  <span className="ghost-preview">
                    <MarkIcon player={currentPlayer} ghost />
                  </span>
                )
              )}

              {showKeyHints && !value && canClick && (
                <span className="cell-key-hint" aria-hidden="true">
                  {idx + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {status === 'won' && lineCoords && (
        <svg
          className="win-strike-overlay"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line
            className={`win-strike-line winner-${evaluation.winner.toLowerCase()}`}
            x1={lineCoords.x1}
            y1={lineCoords.y1}
            x2={lineCoords.x2}
            y2={lineCoords.y2}
          />
        </svg>
      )}
    </div>
  );
}
