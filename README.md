# Tic-Tac-Toe — Interactive React Edition

An interactive, responsive **Tic-Tac-Toe** web application built with **React 18** and **Vite**, evolved from the original Python Tkinter desktop implementation in [`ttt.py`](./ttt.py).

For a deep dive into the component architecture, data schemas, AI algorithm, and module-by-module reference, see [`CODEBASE.md`](./CODEBASE.md).

---

## Features

- **Two Game Modes**
  - **2 Players**: Local pass-and-play on the same device.
  - **vs Bot**: Single-player mode against an AI opponent with three difficulty levels:
    - **Casual**: Makes mostly random moves with occasional opportunistic wins.
    - **Smart**: Takes immediate wins, blocks immediate threats, and favors center/corner control.
    - **Unbeatable**: Optimal play powered by Minimax with alpha-beta pruning and depth scoring.
- **Playable Customization**
  - Choose whether to play as **`X`** or **`O`** in Bot mode.
  - Configure the **First Turn** rule: `Random` (matching `ttt.py`), `Alternate`, or `Always X`.
- **Interactive Visuals & Feedback**
  - **Hover Ghost Preview**: Preview your `X` or `O` mark on empty squares before clicking.
  - **Animated SVG Marks & Win Strike**: Smooth stroke-draw animations for `X`, `O`, and the winning 3-in-a-row line.
  - **Clear Outcome States**: Winning squares highlight in green with a canvas confetti burst; tied boards shake gently and turn all 9 squares yellow.
  - **Three Themes**: Switch live between **Neon** (dark), **Arcade** (pastel homage to `ttt.py`), and **Light**.
- **Move Timeline, Undo & Scoreboard**
  - **Scoreboard & Streaks**: Tracks `X` wins, `Ties`, `O` wins, active turn badges, and current win streaks (`🔥`).
  - **Move Timeline**: Click any move chip (`Start`, `#1 X · R2·C2`, etc.) to inspect earlier board states or jump back to live play.
  - **Undo**: Step back during an active round (`Undo` returns to your previous turn in Bot mode).
- **Keyboard Shortcuts & Synthesized Audio**
  - Press **`1`–`9`** to place a mark, **`Z`** to undo, and **`R`** to start a new round (with toggleable key hints).
  - Zero-asset **Web Audio API** sound effects for moves, wins, ties, and UI clicks, with a mute toggle.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React `^18.3.1` |
| Build Tool & Dev Server | Vite `^5.4.11` (`@vitejs/plugin-react` `^4.3.4`) |
| Styling | Vanilla CSS with custom properties (`data-theme`) & keyframe animations |
| Audio | Browser Web Audio API (`AudioContext`) |
| Legacy Reference | Python 3 + Tkinter ([`ttt.py`](./ttt.py)) |

---

## Project Structure

```text
.
├── .gitignore
├── CODEBASE.md                 # Detailed technical & data-model documentation
├── README.md                   # Project overview and setup guide
├── index.html                  # HTML entry point and Google Fonts (Inter, Space Grotesk)
├── package.json                # Dependencies and npm scripts
├── package-lock.json           # Locked dependency tree
├── vite.config.js              # Vite configuration with React plugin
├── ttt.py                      # Original Python Tkinter Tic-Tac-Toe codebase
└── src/
    ├── main.jsx                # React root mount (StrictMode)
    ├── App.jsx                 # Application state, AI turn loop, keyboard shortcuts
    ├── index.css               # Themes (neon, arcade, light), layout, and animations
    ├── components/
    │   ├── Board.jsx           # 3x3 interactive grid, ghost previews, win strike overlay
    │   ├── Confetti.jsx        # Canvas particle burst on win
    │   ├── GameControls.jsx    # Mode, difficulty, mark, starter, theme, and action controls
    │   ├── MarkIcon.jsx        # Animated SVG X and O icons
    │   ├── MoveHistory.jsx     # Interactive move timeline chips
    │   └── ScoreBoard.jsx      # X / Ties / O scorecards, turn indicator, win streak
    └── utils/
        ├── gameLogic.js        # Board evaluation, win lines, Minimax AI, coordinate helpers
        └── sound.js            # Web Audio API tone synthesizer
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open the local URL printed in the terminal (by default `http://localhost:5173/`).

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with hot module replacement |
| `npm run build` | Bundle production assets into `dist/` |
| `npm run preview` | Preview the production build locally |

### Running the Original Python Version (Optional)

```bash
python ttt.py
```

---

## Controls & Shortcuts

| Input | Action |
| --- | --- |
| **Click / Tap cell** | Place `X` or `O` on an empty square |
| **`1` – `9`** | Place mark in cells 1 (top-left) through 9 (bottom-right) |
| **`Z`** | Undo the last move (during an active round) |
| **`R`** | Start a new round |
