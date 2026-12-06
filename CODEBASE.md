# Codebase & Data Documentation

This document describes the architecture, data structures, state flow, AI algorithms, audio synthesizer, styling tokens, and component contracts for the **Tic-Tac-Toe React** codebase, along with how it maps from the original Python Tkinter script [`ttt.py`](./ttt.py).

---

## 1. Architecture Overview

The application follows a unidirectional data flow centered in [`src/App.jsx`](./src/App.jsx):

```text
src/main.jsx
  └── <App /> (owns game state, AI turn effect, keyboard shortcuts, audio triggers)
        ├── <Confetti />      (canvas particle animation when evaluation.status === 'won')
        ├── <ScoreBoard />    (displays X, Ties, O scores, active turn, and win streak)
        ├── <Board />         (3x3 button grid + ghost hover preview + win strike SVG)
        │     └── <MarkIcon /> (animated SVG X or O)
        ├── <MoveHistory />   (move timeline chips for inspecting/branching snapshots)
        └── <GameControls />  (mode, difficulty, symbol, starter rule, theme, toggles)
```

Pure game rules and AI calculations live in [`src/utils/gameLogic.js`](./src/utils/gameLogic.js), and synthesized sound generation lives in [`src/utils/sound.js`](./src/utils/sound.js).

---

## 2. Data Structures & State Schema

### 2.1 Board Representation (`board`)
A flat 9-element array (`Array<('X' | 'O' | null)>`) representing the 3×3 grid in row-major order:

| Index | Row / Column | Label (`formatCellLabel`) |
| :---: | :---: | :---: |
| `0`, `1`, `2` | Row 1, Cols 1–3 | `R1·C1`, `R1·C2`, `R1·C3` |
| `3`, `4`, `5` | Row 2, Cols 1–3 | `R2·C1`, `R2·C2`, `R2·C3` |
| `6`, `7`, `8` | Row 3, Cols 1–3 | `R3·C1`, `R3·C2`, `R3·C3` |

### 2.2 Winning Lines (`WINNING_LINES`)
Defined in [`src/utils/gameLogic.js`](./src/utils/gameLogic.js), each entry pairs a 3-cell index tuple with normalized `0–100` SVG coordinates (`coords`) used by `<Board />` to animate the winning strike-through line:

```js
{
  indices: [number, number, number], // 3 board indices (row, col, or diagonal)
  coords: { x1: number, y1: number, x2: number, y2: number }
}
```

Covers all 8 winning lines:
- **Rows**: `[0, 1, 2]`, `[3, 4, 5]`, `[6, 7, 8]`
- **Columns**: `[0, 3, 6]`, `[1, 4, 7]`, `[2, 5, 8]`
- **Diagonals**: `[0, 4, 8]`, `[2, 4, 6]`

### 2.3 Evaluation Result (`evaluation`)
Returned by `evaluateBoard(board)` and memoized in `App.jsx`:

```js
{
  status: 'playing' | 'won' | 'tie',
  winner: 'X' | 'O' | null,
  line: [number, number, number] | null,
  lineCoords: { x1: number, y1: number, x2: number, y2: number } | null
}
```

### 2.4 Move History (`history` & `stepIndex`)
`history` is an ordered array of board snapshots enabling Move Timeline inspection, branching, and Undo:

```js
{
  board: Array<'X' | 'O' | null>, // 9-cell board snapshot
  nextPlayer: 'X' | 'O',          // Player scheduled to move next
  lastMove: number | null,        // Index (0–8) played to reach this snapshot, or null at Start
  movedBy: 'X' | 'O' | null       // Player who made lastMove, or null at Start
}
```

- `stepIndex` (`number`): Points to the snapshot currently rendered (`0 <= stepIndex < history.length`).
- `isViewingLive`: `stepIndex === history.length - 1`.

### 2.5 Application State in `App.jsx`

| State / Ref | Type | Default | Purpose |
| --- | --- | --- | --- |
| `mode` | `'pvp' \| 'ai'` | `'ai'` | Local 2-player vs Bot opponent |
| `difficulty` | `'casual' \| 'smart' \| 'unbeatable'` | `'smart'` | AI decision strategy |
| `humanSymbol` | `'X' \| 'O'` | `'X'` | Human mark in `ai` mode (`aiPlayer = getOpponent(humanSymbol)`) |
| `starterRule` | `'random' \| 'alternate' \| 'X'` | `'random'` | Who begins each new round |
| `theme` | `'neon' \| 'arcade' \| 'light'` | `'neon'` | Active CSS theme applied to `document.documentElement[data-theme]` |
| `soundEnabled` | `boolean` | `true` | Enables/mutes Web Audio sound effects |
| `showKeyHints` | `boolean` | `true` | Toggles `1`–`9` shortcut badges inside empty squares |
| `startingPlayer` | `'X' \| 'O'` | `getRandomPlayer()` | Starting player for the active round |
| `history` | `Snapshot[]` | 1 empty snapshot | Full move timeline for the active round |
| `stepIndex` | `number` | `0` | Current snapshot index in `history` |
| `scores` | `{ X: number, O: number, ties: number }` | `{ X: 0, O: 0, ties: 0 }` | Session scoreboard |
| `streak` | `{ player: 'X' \| 'O' \| null, count: number }` | `{ player: null, count: 0 }` | Consecutive win tracker (reset on tie/mode change/score reset) |
| `isAiThinking` | `boolean` | `false` | True during the 320–460ms Bot move delay |
| `scoredRoundRef` | `MutableRefObject<boolean>` | `false` | Guards against double-counting a round's score |

---

## 3. Module Reference

### 3.1 [`src/utils/gameLogic.js`](./src/utils/gameLogic.js)
- `PLAYERS`: `['X', 'O']`.
- `createEmptyBoard()`: Returns `Array(9).fill(null)`.
- `getRandomPlayer()`: Randomly returns `'X'` or `'O'`.
- `getOpponent(player)`: Returns `'O'` for `'X'`, and `'X'` for `'O'`.
- `getEmptyIndices(board)`: Returns indices where `board[i] === null`.
- `evaluateBoard(board)`: Checks `WINNING_LINES`, then checks for remaining empty cells to return `'won'`, `'tie'`, or `'playing'`.
- `chooseAIMove(board, aiPlayer, difficulty)`:
  - `'casual'`: 35% chance to take an immediate win; otherwise picks a random empty cell.
  - `'smart'`: Takes an immediate win if available, else blocks the opponent's immediate win, else favors center (`4`, 75%) or open corners (`0, 2, 6, 8`, 70%), else random empty cell.
  - `'unbeatable'`: Runs **Minimax with alpha-beta pruning** (`10 - depth` for AI win, `depth - 10` for human win, `0` for tie) and randomizes among tied top-scoring moves. Uses a fast opening heuristic (`[0, 2, 4, 6, 8]`) when all 9 squares are empty.
- `formatCellLabel(index)`: Formats `0–8` into `'R1·C1'`–`'R3·C3'`.

### 3.2 [`src/utils/sound.js`](./src/utils/sound.js)
Uses a lazily initialized singleton `AudioContext` (`window.AudioContext || window.webkitAudioContext`) with exponential gain envelopes:
- `playMoveSound(player, enabled)`: Triangle wave (`520 Hz`) for `'X'`, sine wave (`392 Hz`) for `'O'`.
- `playWinSound(enabled)`: Ascending 4-note arpeggio (`523.25`, `659.25`, `783.99`, `1046.5 Hz`).
- `playTieSound(enabled)`: Descending two-note tone (`329.63`, `261.63 Hz`).
- `playUiSound(enabled)`: Soft `460 Hz` click for resets, undo, and control changes.

### 3.3 Components (`src/components/`)

| Component | Key Props | Responsibilities |
| --- | --- | --- |
| [`Board.jsx`](./src/components/Board.jsx) | `board`, `currentPlayer`, `evaluation`, `lastMoveIndex`, `isInteractive`, `showKeyHints`, `onCellClick` | Renders 3×3 accessible `role="gridcell"` buttons, ghost mark previews, `is-winning` / `is-tie-cell` / `is-last-move` classes, key hints, and `<svg className="win-strike-overlay">`. |
| [`MarkIcon.jsx`](./src/components/MarkIcon.jsx) | `player`, `ghost`, `className` | Renders animated SVG strokes for `X` (2 diagonal lines) or `O` (circle). |
| [`ScoreBoard.jsx`](./src/components/ScoreBoard.jsx) | `scores`, `currentPlayer`, `evaluation`, `mode`, `aiPlayer`, `streak`, `isAiThinking` | Renders `X`, `Ties`, and `O` cards, active turn indicator (`Turn` / `Thinking...`), and streak pill (`🔥`) when `streak.count >= 2`. |
| [`MoveHistory.jsx`](./src/components/MoveHistory.jsx) | `history`, `stepIndex`, `onSelectStep` | Renders clickable move chips and a `Jump to Live →` button when inspecting past moves. |
| [`GameControls.jsx`](./src/components/GameControls.jsx) | `mode`, `difficulty`, `humanSymbol`, `starterRule`, `theme`, `soundEnabled`, `showKeyHints`, `canUndo`, plus change handlers | Renders `Undo`, `New Round`, `Reset Scores`, segmented controls, and audio/key-hint toggles. |
| [`Confetti.jsx`](./src/components/Confetti.jsx) | `active` | Renders a full-viewport `<canvas>` particle burst with 72 confetti pieces when a round is won on the live board. |

---

## 4. Theming & CSS Tokens ([`src/index.css`](./src/index.css))

Themes are controlled by `:root[data-theme='<name>']` (`neon`, `arcade`, `light`):

| CSS Variable | `neon` | `arcade` | `light` |
| --- | --- | --- | --- |
| `--cell-bg` | `rgba(24, 34, 64, 0.92)` | `#ffd6e7` | `#f8fafc` |
| `--x-color` | `#38bdf8` | `#0284c7` | `#2563eb` |
| `--o-color` | `#f472b6` | `#db2777` | `#e11d48` |
| `--win-bg` / `--win-border` | `rgba(34, 197, 94, 0.22)` / `#22c55e` | `#86efac` / `#16a34a` | `#dcfce7` / `#16a34a` |
| `--tie-bg` / `--tie-border` | `rgba(250, 204, 21, 0.24)` / `#facc15` | `#fde047` / `#ca8a04` | `#fef08a` / `#eab308` |
| `--accent` | `#38bdf8` | `#38bdf8` | `#0f172a` |

---

## 5. Mapping from [`ttt.py`](./ttt.py) to React

| [`ttt.py`](./ttt.py) (Tkinter) | React Equivalent |
| --- | --- |
| `players = ["X", "O"]`, `random.choice(players)` | `PLAYERS`, `getRandomPlayer()` in [`gameLogic.js`](./src/utils/gameLogic.js) |
| `buttons` 3×3 matrix (`""`, `"X"`, `"O"`) | `board` 9-element array in `history[stepIndex]` |
| `next_turn(row, column)` | `handleCellClick(index)` + `commitMove(index)` in [`App.jsx`](./src/App.jsx) |
| `check_winner()` & `empty_spaces()` | `evaluateBoard(board)` & `getEmptyIndices(board)` |
| `bg="green"` on winning cells | `.board-cell.is-winning` (`--win-bg`, `--win-border`) + SVG strike line + confetti |
| `bg="red"` on tie cells | `.board-cell.is-tie-cell` (updated to yellow `--tie-bg`, `--tie-border` + shake) |
| `bg="light pink"` & `bg="sky blue"` button | Preserved in the **Arcade** theme (`--cell-bg: #ffd6e7`, `--accent: #38bdf8`) |
| `new_game()` / `reset_button` | `startNewRound()` / `↻ New Round` button (or `R` key) |
