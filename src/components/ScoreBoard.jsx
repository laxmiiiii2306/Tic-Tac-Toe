export default function ScoreBoard({
  scores,
  currentPlayer,
  evaluation,
  mode,
  aiPlayer,
  streak,
  isAiThinking,
}) {
  const { status, winner } = evaluation;
  const xLabel = mode === 'ai' && aiPlayer === 'X' ? 'Bot (X)' : mode === 'ai' ? 'You (X)' : 'Player X';
  const oLabel = mode === 'ai' && aiPlayer === 'O' ? 'Bot (O)' : mode === 'ai' ? 'You (O)' : 'Player O';

  const isXActive = status === 'playing' && currentPlayer === 'X';
  const isOActive = status === 'playing' && currentPlayer === 'O';

  return (
    <section className="scoreboard" aria-label="Scoreboard">
      <div
        className={`score-card score-x ${isXActive ? 'is-active' : ''} ${
          winner === 'X' ? 'is-winner' : ''
        }`}
      >
        <div className="score-header">
          <span className="score-badge badge-x">X</span>
          <span className="score-label">{xLabel}</span>
        </div>
        <div className="score-value">{scores.X}</div>
        {isXActive && (
          <span className="turn-pip">{isAiThinking && aiPlayer === 'X' ? 'Thinking...' : 'Turn'}</span>
        )}
      </div>

      <div className={`score-card score-tie ${status === 'tie' ? 'is-winner' : ''}`}>
        <div className="score-header">
          <span className="score-label">Ties</span>
        </div>
        <div className="score-value">{scores.ties}</div>
        {streak.count >= 2 && streak.player && (
          <span className="streak-pill" title="Current win streak">
            🔥 {streak.player} ×{streak.count}
          </span>
        )}
      </div>

      <div
        className={`score-card score-o ${isOActive ? 'is-active' : ''} ${
          winner === 'O' ? 'is-winner' : ''
        }`}
      >
        <div className="score-header">
          <span className="score-badge badge-o">O</span>
          <span className="score-label">{oLabel}</span>
        </div>
        <div className="score-value">{scores.O}</div>
        {isOActive && (
          <span className="turn-pip">{isAiThinking && aiPlayer === 'O' ? 'Thinking...' : 'Turn'}</span>
        )}
      </div>
    </section>
  );
}
