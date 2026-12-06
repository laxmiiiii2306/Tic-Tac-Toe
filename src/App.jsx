import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Board from './components/Board';
import Confetti from './components/Confetti';
import GameControls from './components/GameControls';
import MoveHistory from './components/MoveHistory';
import ScoreBoard from './components/ScoreBoard';
import {
  chooseAIMove,
  createEmptyBoard,
  evaluateBoard,
  getOpponent,
  getRandomPlayer,
} from './utils/gameLogic';
import {
  playMoveSound,
  playTieSound,
  playUiSound,
  playWinSound,
} from './utils/sound';

function pickStartingPlayer(rule, previousStarter) {
  if (rule === 'X') return 'X';
  if (rule === 'alternate' && previousStarter) {
    return getOpponent(previousStarter);
  }
  return getRandomPlayer();
}

export default function App() {
  const [mode, setMode] = useState('ai'); // 'pvp' | 'ai'
  const [difficulty, setDifficulty] = useState('smart'); // 'casual' | 'smart' | 'unbeatable'
  const [humanSymbol, setHumanSymbol] = useState('X');
  const [starterRule, setStarterRule] = useState('random'); // 'random' | 'alternate' | 'X'
  const [theme, setTheme] = useState('neon'); // 'neon' | 'arcade' | 'light'
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showKeyHints, setShowKeyHints] = useState(true);

  const [startingPlayer, setStartingPlayer] = useState(() => getRandomPlayer());
  const [history, setHistory] = useState(() => [
    {
      board: createEmptyBoard(),
      nextPlayer: startingPlayer,
      lastMove: null,
      movedBy: null,
    },
  ]);
  const [stepIndex, setStepIndex] = useState(0);

  const [scores, setScores] = useState({ X: 0, O: 0, ties: 0 });
  const [streak, setStreak] = useState({ player: null, count: 0 });
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Track which round outcome was already scored so rewinding history doesn't double-count
  const scoredRoundRef = useRef(false);

  const aiPlayer = getOpponent(humanSymbol);
  const currentSnapshot = history[stepIndex];
  const isViewingLive = stepIndex === history.length - 1;
  const evaluation = useMemo(
    () => evaluateBoard(currentSnapshot.board),
    [currentSnapshot.board]
  );

  // Sync theme attribute to root document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const startNewRound = useCallback(
    (nextRule = starterRule) => {
      const starter = pickStartingPlayer(nextRule, startingPlayer);
      scoredRoundRef.current = false;
      setIsAiThinking(false);
      setStartingPlayer(starter);
      setHistory([
        {
          board: createEmptyBoard(),
          nextPlayer: starter,
          lastMove: null,
          movedBy: null,
        },
      ]);
      setStepIndex(0);
      playUiSound(soundEnabled);
    },
    [starterRule, startingPlayer, soundEnabled]
  );

  const commitMove = useCallback(
    (index) => {
      const activeSlice = history.slice(0, stepIndex + 1);
      const latest = activeSlice[activeSlice.length - 1];

      if (latest.board[index] !== null) return;
      if (evaluateBoard(latest.board).status !== 'playing') return;

      const nextBoard = [...latest.board];
      const mover = latest.nextPlayer;
      nextBoard[index] = mover;

      const nextEval = evaluateBoard(nextBoard);
      const nextEntry = {
        board: nextBoard,
        nextPlayer: getOpponent(mover),
        lastMove: index,
        movedBy: mover,
      };
      const updatedHistory = [...activeSlice, nextEntry];

      setHistory(updatedHistory);
      setStepIndex(updatedHistory.length - 1);

      if (nextEval.status === 'won') {
        playWinSound(soundEnabled);
        if (!scoredRoundRef.current) {
          scoredRoundRef.current = true;
          setScores((s) => ({ ...s, [nextEval.winner]: s[nextEval.winner] + 1 }));
          setStreak((prev) =>
            prev.player === nextEval.winner
              ? { player: nextEval.winner, count: prev.count + 1 }
              : { player: nextEval.winner, count: 1 }
          );
        }
      } else if (nextEval.status === 'tie') {
        playTieSound(soundEnabled);
        if (!scoredRoundRef.current) {
          scoredRoundRef.current = true;
          setScores((s) => ({ ...s, ties: s.ties + 1 }));
          setStreak({ player: null, count: 0 });
        }
      } else {
        playMoveSound(mover, soundEnabled);
      }
    },
    [history, stepIndex, soundEnabled]
  );

  // Trigger AI move automatically when playing vs Bot on the live board
  useEffect(() => {
    if (mode !== 'ai') return undefined;
    if (!isViewingLive) return undefined;
    if (evaluation.status !== 'playing') return undefined;
    if (currentSnapshot.nextPlayer !== aiPlayer) return undefined;

    setIsAiThinking(true);
    const delay = 320 + Math.floor(Math.random() * 140);
    const timer = window.setTimeout(() => {
      const moveIdx = chooseAIMove(currentSnapshot.board, aiPlayer, difficulty);
      setIsAiThinking(false);
      if (moveIdx !== null) {
        commitMove(moveIdx);
      }
    }, delay);

    return () => {
      window.clearTimeout(timer);
      setIsAiThinking(false);
    };
  }, [
    mode,
    isViewingLive,
    evaluation.status,
    currentSnapshot.nextPlayer,
    currentSnapshot.board,
    aiPlayer,
    difficulty,
    commitMove,
  ]);

  const handleCellClick = useCallback(
    (index) => {
      if (evaluation.status !== 'playing') return;
      if (mode === 'ai' && currentSnapshot.nextPlayer !== humanSymbol) {
        return;
      }
      if (currentSnapshot.board[index] !== null) return;
      commitMove(index);
    },
    [
      evaluation.status,
      mode,
      currentSnapshot.nextPlayer,
      currentSnapshot.board,
      humanSymbol,
      commitMove,
    ]
  );

  const handleUndo = useCallback(() => {
    if (stepIndex === 0 || evaluation.status !== 'playing') return;
    playUiSound(soundEnabled);

    if (mode === 'ai') {
      // Step back to the human player's previous decision point when possible
      let target = stepIndex - 1;
      if (target > 0 && history[target].nextPlayer === aiPlayer) {
        target -= 1;
      }
      setHistory((prev) => prev.slice(0, target + 1));
      setStepIndex(target);
      return;
    }

    const target = stepIndex - 1;
    setHistory((prev) => prev.slice(0, target + 1));
    setStepIndex(target);
  }, [stepIndex, evaluation.status, mode, history, aiPlayer, soundEnabled]);

  // Keyboard shortcuts: 1-9 to place mark, R for New Round, Z for Undo
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key >= '1' && key <= '9') {
        const idx = Number(key) - 1;
        handleCellClick(idx);
      } else if (key === 'r') {
        startNewRound();
      } else if (key === 'z') {
        handleUndo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleCellClick, startNewRound, handleUndo]);

  const handleModeChange = (nextMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setScores({ X: 0, O: 0, ties: 0 });
    setStreak({ player: null, count: 0 });
    const starter = pickStartingPlayer(starterRule, startingPlayer);
    scoredRoundRef.current = false;
    setStartingPlayer(starter);
    setHistory([
      {
        board: createEmptyBoard(),
        nextPlayer: starter,
        lastMove: null,
        movedBy: null,
      },
    ]);
    setStepIndex(0);
    playUiSound(soundEnabled);
  };

  const handleHumanSymbolChange = (sym) => {
    if (sym === humanSymbol) return;
    setHumanSymbol(sym);
    startNewRound();
  };

  const handleStarterRuleChange = (rule) => {
    setStarterRule(rule);
    startNewRound(rule);
  };

  const handleResetScores = () => {
    setScores({ X: 0, O: 0, ties: 0 });
    setStreak({ player: null, count: 0 });
    playUiSound(soundEnabled);
  };

  const isBoardInteractive =
    evaluation.status === 'playing' &&
    (mode === 'pvp' || currentSnapshot.nextPlayer === humanSymbol);

  let statusText = `${currentSnapshot.nextPlayer}'s Turn`;
  let statusTone = `turn-${currentSnapshot.nextPlayer.toLowerCase()}`;

  if (evaluation.status === 'won') {
    if (mode === 'ai') {
      statusText = evaluation.winner === humanSymbol ? 'You Win!' : 'Bot Wins!';
    } else {
      statusText = `${evaluation.winner} Wins!`;
    }
    statusTone = 'is-won';
  } else if (evaluation.status === 'tie') {
    statusText = "It's a Tie!";
    statusTone = 'is-tie';
  } else if (isAiThinking) {
    statusText = 'Bot is thinking...';
  } else if (!isViewingLive) {
    statusText = `Viewing Move #${stepIndex} (${currentSnapshot.nextPlayer}'s Turn)`;
  } else if (mode === 'ai') {
    statusText =
      currentSnapshot.nextPlayer === humanSymbol
        ? `Your Turn (${humanSymbol})`
        : `Bot's Turn (${aiPlayer})`;
  }

  return (
    <div className="app-shell">
      <Confetti active={evaluation.status === 'won' && isViewingLive} />

      <main className="game-card">
        <header className="game-header">
          <div className="brand">
            <span className="brand-marks" aria-hidden="true">
              <span className="mini-x">X</span>
              <span className="mini-o">O</span>
            </span>
            <div>
              <h1>Tic-Tac-Toe</h1>
              <p className="subtitle">Interactive React Edition</p>
            </div>
          </div>

          <div className={`status-banner ${statusTone}`} role="status" aria-live="polite">
            <span className="status-dot" aria-hidden="true" />
            <span>{statusText}</span>
          </div>
        </header>

        <ScoreBoard
          scores={scores}
          currentPlayer={currentSnapshot.nextPlayer}
          evaluation={evaluation}
          mode={mode}
          aiPlayer={aiPlayer}
          streak={streak}
          isAiThinking={isAiThinking}
        />

        <Board
          board={currentSnapshot.board}
          currentPlayer={currentSnapshot.nextPlayer}
          evaluation={evaluation}
          lastMoveIndex={currentSnapshot.lastMove}
          isInteractive={isBoardInteractive}
          showKeyHints={showKeyHints}
          onCellClick={handleCellClick}
        />

        <MoveHistory
          history={history}
          stepIndex={stepIndex}
          onSelectStep={(idx) => {
            setStepIndex(idx);
            playUiSound(soundEnabled);
          }}
        />

        <GameControls
          mode={mode}
          onModeChange={handleModeChange}
          difficulty={difficulty}
          onDifficultyChange={(lvl) => {
            setDifficulty(lvl);
            playUiSound(soundEnabled);
          }}
          humanSymbol={humanSymbol}
          onHumanSymbolChange={handleHumanSymbolChange}
          starterRule={starterRule}
          onStarterRuleChange={handleStarterRuleChange}
          theme={theme}
          onThemeChange={(t) => {
            setTheme(t);
            playUiSound(soundEnabled);
          }}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          showKeyHints={showKeyHints}
          onToggleKeyHints={() => {
            setShowKeyHints((prev) => !prev);
            playUiSound(soundEnabled);
          }}
          canUndo={stepIndex > 0 && evaluation.status === 'playing' && !isAiThinking}
          onUndo={handleUndo}
          onNewGame={() => startNewRound()}
          onResetScores={handleResetScores}
        />
      </main>
    </div>
  );
}
