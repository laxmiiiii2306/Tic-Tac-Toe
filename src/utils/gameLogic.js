export const PLAYERS = ['X', 'O'];

export const WINNING_LINES = [
  // Horizontal rows (from ttt.py)
  { indices: [0, 1, 2], coords: { x1: 12, y1: 16, x2: 88, y2: 16 } },
  { indices: [3, 4, 5], coords: { x1: 12, y1: 50, x2: 88, y2: 50 } },
  { indices: [6, 7, 8], coords: { x1: 12, y1: 84, x2: 88, y2: 84 } },
  // Vertical columns (from ttt.py)
  { indices: [0, 3, 6], coords: { x1: 16, y1: 12, x2: 16, y2: 88 } },
  { indices: [1, 4, 7], coords: { x1: 50, y1: 12, x2: 50, y2: 88 } },
  { indices: [2, 5, 8], coords: { x1: 84, y1: 12, x2: 84, y2: 88 } },
  // Major diagonal & other diagonal (from ttt.py)
  { indices: [0, 4, 8], coords: { x1: 14, y1: 14, x2: 86, y2: 86 } },
  { indices: [2, 4, 6], coords: { x1: 86, y1: 14, x2: 14, y2: 86 } },
];

export function createEmptyBoard() {
  return Array(9).fill(null);
}

export function getRandomPlayer() {
  return PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
}

export function getOpponent(player) {
  return player === 'X' ? 'O' : 'X';
}

export function getEmptyIndices(board) {
  const empty = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) empty.push(i);
  }
  return empty;
}

/**
 * Evaluates the current 3x3 board state.
 * Mirrors check_winner() from ttt.py while returning structured line metadata for UI highlights.
 */
export function evaluateBoard(board) {
  for (const { indices, coords } of WINNING_LINES) {
    const [a, b, c] = indices;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return {
        status: 'won',
        winner: board[a],
        line: indices,
        lineCoords: coords,
      };
    }
  }

  if (getEmptyIndices(board).length === 0) {
    return {
      status: 'tie',
      winner: null,
      line: null,
      lineCoords: null,
    };
  }

  return {
    status: 'playing',
    winner: null,
    line: null,
    lineCoords: null,
  };
}

function findImmediateWinningMove(board, player) {
  for (const idx of getEmptyIndices(board)) {
    const next = [...board];
    next[idx] = player;
    if (evaluateBoard(next).winner === player) {
      return idx;
    }
  }
  return null;
}

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function minimax(board, depth, isMaximizing, aiPlayer, humanPlayer, alpha, beta) {
  const result = evaluateBoard(board);
  if (result.status === 'won') {
    return result.winner === aiPlayer ? 10 - depth : depth - 10;
  }
  if (result.status === 'tie') {
    return 0;
  }

  const empty = getEmptyIndices(board);

  if (isMaximizing) {
    let best = -Infinity;
    for (const idx of empty) {
      board[idx] = aiPlayer;
      const score = minimax(board, depth + 1, false, aiPlayer, humanPlayer, alpha, beta);
      board[idx] = null;
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
      if (beta <= alpha) break;
    }
    return best;
  }

  let best = Infinity;
  for (const idx of empty) {
    board[idx] = humanPlayer;
    const score = minimax(board, depth + 1, true, aiPlayer, humanPlayer, alpha, beta);
    board[idx] = null;
    best = Math.min(best, score);
    beta = Math.min(beta, best);
    if (beta <= alpha) break;
  }
  return best;
}

function getBestMinimaxMove(board, aiPlayer) {
  const empty = getEmptyIndices(board);
  if (empty.length === 0) return null;

  // Fast opening heuristic when board is completely empty to avoid redundant search
  if (empty.length === 9) {
    return pickRandom([0, 2, 4, 6, 8]);
  }

  const humanPlayer = getOpponent(aiPlayer);
  const workingBoard = [...board];
  let bestScore = -Infinity;
  let bestMoves = [];

  for (const idx of empty) {
    workingBoard[idx] = aiPlayer;
    const score = minimax(workingBoard, 0, false, aiPlayer, humanPlayer, -Infinity, Infinity);
    workingBoard[idx] = null;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [idx];
    } else if (score === bestScore) {
      bestMoves.push(idx);
    }
  }

  return pickRandom(bestMoves);
}

/**
 * Selects an AI move based on difficulty: 'casual', 'smart', or 'unbeatable'.
 */
export function chooseAIMove(board, aiPlayer, difficulty = 'smart') {
  const empty = getEmptyIndices(board);
  if (empty.length === 0) return null;

  const humanPlayer = getOpponent(aiPlayer);

  if (difficulty === 'casual') {
    if (Math.random() < 0.35) {
      const winMove = findImmediateWinningMove(board, aiPlayer);
      if (winMove !== null) return winMove;
    }
    return pickRandom(empty);
  }

  if (difficulty === 'smart') {
    const winMove = findImmediateWinningMove(board, aiPlayer);
    if (winMove !== null) return winMove;

    const blockMove = findImmediateWinningMove(board, humanPlayer);
    if (blockMove !== null) return blockMove;

    if (board[4] === null && Math.random() < 0.75) return 4;

    const openCorners = [0, 2, 6, 8].filter((i) => board[i] === null);
    if (openCorners.length > 0 && Math.random() < 0.7) {
      return pickRandom(openCorners);
    }

    return pickRandom(empty);
  }

  return getBestMinimaxMove(board, aiPlayer);
}

export function formatCellLabel(index) {
  const row = Math.floor(index / 3) + 1;
  const col = (index % 3) + 1;
  return `R${row}·C${col}`;
}
