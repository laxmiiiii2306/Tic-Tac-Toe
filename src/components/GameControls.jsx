export default function GameControls({
  mode,
  onModeChange,
  difficulty,
  onDifficultyChange,
  humanSymbol,
  onHumanSymbolChange,
  starterRule,
  onStarterRuleChange,
  theme,
  onThemeChange,
  soundEnabled,
  onToggleSound,
  showKeyHints,
  onToggleKeyHints,
  canUndo,
  onUndo,
  onNewGame,
  onResetScores,
}) {
  return (
    <div className="controls-panel">
      <div className="action-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo last move (Z)"
        >
          ↩ Undo
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onNewGame}
          title="Start a new round (R)"
        >
          ↻ New Round
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onResetScores}
          title="Reset scoreboard counters"
        >
          Reset Scores
        </button>
      </div>

      <div className="settings-grid">
        <div className="setting-group">
          <span className="setting-label">Mode</span>
          <div className="segmented-control" role="group" aria-label="Game mode">
            <button
              type="button"
              className={`seg-btn ${mode === 'pvp' ? 'is-selected' : ''}`}
              onClick={() => onModeChange('pvp')}
            >
              2 Players
            </button>
            <button
              type="button"
              className={`seg-btn ${mode === 'ai' ? 'is-selected' : ''}`}
              onClick={() => onModeChange('ai')}
            >
              vs Bot
            </button>
          </div>
        </div>

        {mode === 'ai' && (
          <>
            <div className="setting-group">
              <span className="setting-label">Bot Level</span>
              <div className="segmented-control" role="group" aria-label="Bot difficulty">
                {['casual', 'smart', 'unbeatable'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={`seg-btn ${difficulty === level ? 'is-selected' : ''}`}
                    onClick={() => onDifficultyChange(level)}
                  >
                    {level[0].toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <span className="setting-label">Play As</span>
              <div className="segmented-control" role="group" aria-label="Your mark">
                {['X', 'O'].map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    className={`seg-btn ${humanSymbol === sym ? 'is-selected' : ''}`}
                    onClick={() => onHumanSymbolChange(sym)}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="setting-group">
          <span className="setting-label">First Turn</span>
          <div className="segmented-control" role="group" aria-label="Starting player rule">
            {[
              { id: 'random', label: 'Random' },
              { id: 'alternate', label: 'Alternate' },
              { id: 'X', label: 'Always X' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`seg-btn ${starterRule === opt.id ? 'is-selected' : ''}`}
                onClick={() => onStarterRuleChange(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="setting-group">
          <span className="setting-label">Theme</span>
          <div className="segmented-control" role="group" aria-label="Visual theme">
            {[
              { id: 'neon', label: 'Neon' },
              { id: 'arcade', label: 'Arcade' },
              { id: 'light', label: 'Light' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                className={`seg-btn ${theme === t.id ? 'is-selected' : ''}`}
                onClick={() => onThemeChange(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="utility-toggles">
        <button
          type="button"
          className={`pill-toggle ${soundEnabled ? 'is-on' : ''}`}
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
        >
          {soundEnabled ? '🔊 Sound On' : '🔇 Muted'}
        </button>
        <button
          type="button"
          className={`pill-toggle ${showKeyHints ? 'is-on' : ''}`}
          onClick={onToggleKeyHints}
          aria-pressed={showKeyHints}
        >
          ⌨️ Keys 1–9 {showKeyHints ? 'On' : 'Off'}
        </button>
      </div>
    </div>
  );
}
