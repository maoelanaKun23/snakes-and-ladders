# Snakes & Ladders (React + Vite)

A single-player Snakes and Ladders web application built with React (JavaScript) and Vite.

## Features

- **10×10 Serpentine Board**: Squares numbered 1 (bottom-left) to 100 (top-left), alternating left-to-right and right-to-left on each row.
- **Snakes & Ladders Transitions**:
  - **Ladders (green)**: `2 → 38`, `7 → 14`, `8 → 31`, `15 → 26`, `28 → 84`
  - **Snakes (red)**: `16 → 6`, `40 → 11`, `62 → 19`, `64 → 60`, `99 → 80`
  - Destination numbers are displayed inside their source squares in green (ladders) and red (snakes).
- **Validated Move Controls**: Accepts whole numbers from `1` to `6`, rejects empty values, non-numeric strings, decimals, `0`, and values greater than `6`, clamps reaching `100` to trigger the win state, and includes a **Reset Game** button.
- **Position Display (FizzBuzz-style Rules)**:
  - `3`: `foo`
  - `4`: `baz`
  - `5`: `bar`
  - `7`: `jazz`
  - `9`: `huzz`
  - `3 & 5`: `foobar`
  - Other combinations combine applicable words in order (e.g., `12` → `foo baz`, `20` → `baz bar`).

## Prerequisites

- Node.js 18+ (tested on Node 20)
- npm 9+

## Installation & Running Locally

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite (typically `http://localhost:5173`).

## Running Tests & Production Build

```bash
# Run unit tests for board numbering, snakes/ladders, input validation, and FizzBuzz formatting
npm test

# Create a production build
npm run build

# Preview the production build locally
npm run preview
```

## Project Structure

```text
src/
├── components/
│   ├── BoardCell.jsx        # Individual grid cell with square number, snake/ladder destination, and pawn slot
│   ├── GameBoard.jsx        # 10x10 serpentine grid and SVG connector overlay
│   ├── GameControls.jsx     # Validated 1–6 text input, Move button, and Reset Game button
│   ├── GameStatus.jsx       # Current turn feedback, win banner, and recent move log
│   ├── PlayerPawn.jsx       # Player pawn token
│   └── PositionDisplay.jsx  # Numerical position and FizzBuzz-style label below the board
├── constants/
│   └── boardConfig.js       # Board dimensions and exact snakes/ladders configuration
├── utils/
│   ├── gameLogic.js         # Pure functions for board layout, move calculation, validation, and label formatting
│   └── gameLogic.test.js    # Unit tests using Node's built-in test runner
├── App.jsx                  # Application state and layout
├── index.css                # Responsive styling for desktop and mobile
└── main.jsx                 # React entry point
```

## AI Assistance Disclosure

This project was generated and verified with the assistance of an AI coding agent (Antigravity / Gemini), including project scaffolding, React component implementation, styling, unit tests, and verification.
