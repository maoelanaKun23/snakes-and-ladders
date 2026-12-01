# Snakes & Ladders — Technical Documentation

This document provides a complete architectural, algorithmic, and React-focused walkthrough of the **Snakes & Ladders** project to support code comprehension and technical interview preparation. Every explanation, file path, symbol name, and code snippet reflects the actual source code in this repository.

---

## 1. Project Architecture

### Folder Structure

```text
snakes-and-ladders/
├── .gitignore                      # Ignores node_modules, dist, and .DS_Store
├── README.md                       # Setup, scripts, features, and project overview
├── TECHNICAL_DOCUMENTATION.md      # Comprehensive technical & interview documentation
├── index.html                      # HTML entry shell containing #root and main.jsx script
├── package.json                    # Project metadata, scripts, and minimal dependencies
├── package-lock.json               # Locked dependency tree
├── vite.config.js                  # Vite configuration with React plugin and PostCSS settings
└── src/
    ├── main.jsx                    # React DOM entry point (mounts <App /> in StrictMode)
    ├── App.jsx                     # Root component owning game state, handlers, and layout
    ├── index.css                   # Global styles, CSS variables, board grid, and media queries
    ├── constants/
    │   └── boardConfig.js          # Board constants and SNAKES_LADDERS data array
    ├── utils/
    │   ├── gameLogic.js            # Pure game engine functions (board, coordinates, moves, validation, labels)
    │   └── gameLogic.test.js       # Node built-in unit tests for gameLogic.js
    └── components/
        ├── GameBoard.jsx           # 10x10 serpentine grid + SVG snake/ladder connector overlay
        ├── BoardCell.jsx           # Individual board square with number, badge, transition label, and pawn slot
        ├── PlayerPawn.jsx          # Visual SVG player pawn token
        ├── PositionDisplay.jsx     # Displays numerical position and FizzBuzz-style label below the board
        ├── GameControls.jsx        # Validated 1–6 text input form, Move button, and Reset Game button
        └── GameStatus.jsx          # Turn feedback banner, win banner, and recent move history list
```

*(Runtime-generated directories such as `node_modules/` and `dist/` are excluded from source control via `.gitignore`.)*

### Purpose of Each File

| File | Responsibility |
| :--- | :--- |
| `index.html` | Defines the page `<title>` (`Snakes & Ladders`), responsive viewport meta tag, `<div id="root"></div>`, and loads `/src/main.jsx` as an ES module. |
| `package.json` | Configures `"type": "module"`, scripts (`dev`, `build`, `preview`, `test`), runtime dependencies (`react`, `react-dom`), and dev dependencies (`vite`, `@vitejs/plugin-react`). |
| `vite.config.js` | Registers `@vitejs/plugin-react` and sets `css.postcss.plugins: []` so Vite does not search parent directories outside the project root for PostCSS configuration. |
| `src/main.jsx` | Mounts `<App />` inside React `<StrictMode>` onto `#root` and imports `src/index.css`. |
| `src/constants/boardConfig.js` | Centralizes constants (`BOARD_SIZE`, `TOTAL_SQUARES`, `START_SQUARE`, `WIN_SQUARE`, `MIN_MOVE`, `MAX_MOVE`) and the exact `SNAKES_LADDERS` array. |
| `src/utils/gameLogic.js` | Pure, framework-agnostic JavaScript functions for board generation, coordinate math, snake/ladder mapping, input validation, move calculation, and FizzBuzz position formatting. |
| `src/utils/gameLogic.test.js` | Automated unit test suite using `node:test` and `node:assert/strict` covering all functions in `gameLogic.js`. |
| `src/App.jsx` | Owns application state (`position`, `inputValue`, `validationError`, `moveHistory`), derives `hasWon` and `lastMove`, handles user actions, and composes the UI layout including the Board Legend. |
| `src/components/GameBoard.jsx` | Generates the 10×10 board rows once via `useMemo`, computes SVG line/curve coordinates for all 10 transitions, renders the SVG overlay, and maps rows/columns to `<BoardCell />` components. |
| `src/components/BoardCell.jsx` | Renders one square: its number, `START`/`GOAL` tag (squares `1` and `100`), green ladder (`↑ to`) or red snake (`↓ to`) destination indicator, active cell highlight, and `<PlayerPawn />` if the player is on that square. |
| `src/components/PlayerPawn.jsx` | Renders a circular accessible pawn icon (`role="img"`) with an `aria-label` reflecting the current square. |
| `src/components/PositionDisplay.jsx` | Placed directly below `GameBoard`; displays both the numerical position (`Square {position}`) and the converted label from `formatPositionLabel(position)`. |
| `src/components/GameControls.jsx` | Renders the controlled text input (`id="move-input"`, `inputMode="numeric"`), `Move` submit button, validation error or helper text, and `Reset Game` button. |
| `src/components/GameStatus.jsx` | Displays total move count, win banner (when `hasWon` is true) or last move/transition feedback, and up to the 5 most recent moves. |
| `src/index.css` | Implements the responsive 2-column desktop / 1-column mobile layout, 10×10 CSS Grid with `aspect-ratio: 1 / 1`, SVG overlay layering, color tokens, and breakpoints (`860px`, `480px`). |

### Component Hierarchy

```text
StrictMode (src/main.jsx)
└── App (src/App.jsx)
    ├── GameBoard
    │   └── BoardCell (×100)
    │       └── PlayerPawn (rendered only when isCurrentPosition === true)
    ├── PositionDisplay
    ├── GameControls
    └── GameStatus
```

*(Note: The Board Legend card is rendered directly inside `App.jsx` as semantic JSX rather than a separate component.)*

### Data Flow Between Components

The application follows React's **unidirectional data flow** ("props down, events up"), with `App` acting as the single source of truth:

1. **Initialization:** `App` initializes `position` to `START_SQUARE` (`1`), `inputValue` to `""`, `validationError` to `""`, and `moveHistory` to `[]`. It builds `transitionsMap` once via `getSnakesAndLaddersMap(SNAKES_LADDERS)`.
2. **State → UI (Props Down):**
   - `App` passes `currentPosition={position}` and `transitionsMap` to `GameBoard`.
   - `GameBoard` passes `square`, `transition`, `isCurrentPosition`, and `isAlternateTile` to each of the 100 `BoardCell` instances.
   - The single `BoardCell` with `isCurrentPosition === true` renders `<PlayerPawn position={square} />`.
   - `App` passes `position` to `PositionDisplay` (rendered immediately below `GameBoard`), which calls `formatPositionLabel(position)`.
   - `App` passes `inputValue`, `validationError`, `hasWon`, and callbacks to `GameControls`.
   - `App` passes `position`, `moveCount`, `lastMove`, `hasWon`, and `moveHistory` to `GameStatus`.
3. **User Interaction → State Update (Events Up):**
   - Typing in the input triggers `onInputChange(event.target.value)` in `GameControls`, which calls `handleInputChange` in `App`.
   - Submitting the form calls `onMoveSubmit()`, invoking `handleMoveSubmit` in `App`, which validates `inputValue`, computes the next position via `calculateNextPosition`, updates `position` and `moveHistory`, and clears `inputValue` and `validationError`.
   - Clicking `Reset Game` calls `onReset()`, invoking `handleReset` in `App` to restore all state to initial values.

---

## 2. Core Logic Explanation

All core game rules live in `src/utils/gameLogic.js` as pure functions that do not depend on React or the DOM.

### 1. How the 10×10 Serpentine Board Is Generated

HTML/CSS Grid renders items from **top-left to bottom-right** (row 0 to row 9, column 0 to column 9). However, Snakes and Ladders starts with square `1` at the **bottom-left** and ends with square `100` at the **top-left**, alternating direction on each row.

`generateBoardRows()` bridges this difference by iterating `rowFromTop` from `0` to `9` and converting each visual row into its bottom-up index:

- `rowFromBottom = BOARD_SIZE - 1 - rowFromTop` (`9` for the top row, `0` for the bottom row).
- `rowStart = rowFromBottom * BOARD_SIZE + 1` (e.g., `91` for the top row, `1` for the bottom row).
- `isLeftToRight = rowFromBottom % 2 === 0`:
  - **Even `rowFromBottom`** (`0, 2, 4, 6, 8` → squares `1–10`, `21–30`, ..., `81–90`): increases left-to-right via `rowStart + col`.
  - **Odd `rowFromBottom`** (`1, 3, 5, 7, 9` → squares `11–20`, `31–40`, ..., `91–100`): decreases left-to-right (so numbers increase right-to-left) via `rowStart + (BOARD_SIZE - 1 - col)`.

Concrete examples:
- Top row (`rowFromTop = 0`, `rowFromBottom = 9`, odd): `rowStart = 91`. At `col = 0`, `91 + 9 = 100` (top-left). At `col = 9`, `91 + 0 = 91` (top-right).
- Bottom row (`rowFromTop = 9`, `rowFromBottom = 0`, even): `rowStart = 1`. At `col = 0`, `1 + 0 = 1` (bottom-left). At `col = 9`, `1 + 9 = 10` (bottom-right).

### 2. How Square Numbers Are Mapped to Row and Column Coordinates

`getSquareCoordinates(square)` performs the inverse calculation so `GameBoard.jsx` can draw SVG connector lines/curves between any two squares:

1. Validates that `square` is an integer in `[1, 100]`; throws a `RangeError` otherwise.
2. Uses zero-based index `(square - 1)`:
   - `rowFromBottom = Math.floor((square - 1) / 10)` (which tenth-band the square belongs to, `0..9`).
   - `rowFromTop = 9 - rowFromBottom` (visual CSS grid row `0..9`).
   - `offsetInRow = (square - 1) % 10` (`0..9` along the path of that row).
   - `col`: if `rowFromBottom % 2 === 0`, `col = offsetInRow`; otherwise `col = 9 - offsetInRow`.
3. Converts `(rowFromTop, col)` into percentage centers for the `100×100` SVG `viewBox`:
   - `xPercent = (col + 0.5) * (100 / 10)` (e.g., `col = 0` → `5`, `col = 9` → `95`).
   - `yPercent = (rowFromTop + 0.5) * (100 / 10)` (e.g., `row = 0` → `5`, `row = 9` → `95`).

Adding `0.5` targets the **center** of each 10%×10% square rather than its top-left corner.

### 3. How Player Movement Works

`calculateNextPosition(currentPosition, steps, transitionsMap)` computes each move deterministically:

1. Adds `steps` to `currentPosition`: `rawTarget = currentPosition + steps`.
2. Checks clamping: `wasClamped = rawTarget > WIN_SQUARE` (`100`).
3. Clamps the landed square: `landedPosition = Math.min(WIN_SQUARE, rawTarget)`.
4. Looks up any transition on `landedPosition` in `transitionsMap`.
5. Computes `finalPosition = transition ? transition.to : landedPosition`.
6. Sets `hasWon = finalPosition === WIN_SQUARE`.

Note: Because square `100` has no snake or ladder, clamping any overshoot to `100` guarantees `finalPosition === 100` and triggers the winning state. Meanwhile, landing exactly on `99` (e.g., `95 + 4`) triggers the snake `[99, 80]` and moves the pawn back to `80` (`hasWon: false`).

### 4. How Snakes and Ladders Are Detected and Executed

- `SNAKES_LADDERS` in `src/constants/boardConfig.js` stores `[from, to]` tuples.
- `getSnakesAndLaddersMap(entries)` iterates those tuples and builds a JavaScript `Map` keyed by `from`. Each value is `{ from, to, type }` where `type` is determined dynamically:
  - `to > from` → `'ladder'` (`[2, 38]`, `[7, 14]`, `[8, 31]`, `[15, 26]`, `[28, 84]`)
  - `to < from` → `'snake'` (`[16, 6]`, `[40, 11]`, `[62, 19]`, `[64, 60]`, `[99, 80]`)
- During rendering, `GameBoard` passes `transitionsMap.get(square) ?? null` to `BoardCell`, which displays `↑ {to}` in green (`board-cell-destination--ladder`) or `↓ {to}` in red (`board-cell-destination--snake`).
- During movement, `calculateNextPosition` checks `transitionsMap.get(landedPosition)` in $O(1)$ time and immediately sets `finalPosition` to `transition.to` so the pawn teleports in the same turn.

### 5. How Position Replacement Rules Work

`formatPositionLabel(position)` converts the numeric position into its FizzBuzz-style string:

1. Guard: if `position` is not a positive integer (`!Number.isInteger(position) || position < 1`), returns `String(position)`.
2. Computes boolean divisibility flags for `3`, `4`, `5`, `7`, and `9`.
3. Builds `words` in priority/order:
   - **If divisible by both `3` and `5`:** pushes `'foobar'`, then checks remaining divisors `4` (`'baz'`), `7` (`'jazz'`), and `9` (`'huzz'`).
     - Examples: `15` → `'foobar'`, `30` → `'foobar'`, `45` → `'foobar huzz'`, `60` → `'foobar baz'`, `90` → `'foobar huzz'`.
   - **Otherwise:**
     - If divisible by `3` **and not** divisible by `9` (`div3 && !div9`): pushes `'foo'`. Because every multiple of `9` is also a multiple of `3`, suppressing `'foo'` when `div9` is true ensures `9` outputs `'huzz'` (instead of `'foo huzz'`), `18` outputs `'huzz'`, `36` outputs `'baz huzz'`, and `63` outputs `'jazz huzz'`.
     - If divisible by `4`: pushes `'baz'`.
     - If divisible by `5`: pushes `'bar'`.
     - If divisible by `7`: pushes `'jazz'`.
     - If divisible by `9`: pushes `'huzz'`.
4. Joins `words` with `' '` if non-empty; otherwise returns `String(position)` (e.g., `1` → `'1'`, `2` → `'2'`).

### 6. How Input Validation Works

`validateMoveInput(rawValue)` enforces whole integers from `1` to `6`:

1. Normalizes non-string values to `''` and trims surrounding whitespace (`" 4 "` is accepted as `4`).
2. **Empty check:** if `trimmed.length === 0`, returns an error prompting for a whole number from 1 to 6.
3. **Decimal check:** `/^-?(?:\d+\.\d*|\.\d+)$/.test(trimmed)` catches `"1.5"`, `"2.0"`, `".5"`, `"3."`, `"-1.2"` and returns a decimal-specific error message.
4. **Integer check:** `/^-?\d+$/.test(trimmed)` matches whole numbers (positive, zero, or negative):
   - **Leading-zero check:** `/^-?0\d+$/.test(trimmed)` rejects `"03"`, `"-01"`, `"00"` so only canonical numbers `1`–`6` are accepted.
   - **Range check:** `Number.parseInt(trimmed, 10)` must satisfy `1 <= parsed <= 6`, rejecting `"0"`, `"-1"`, `"7"`, `"10"`.
5. **Fallback:** anything else (e.g., `"abc"`, `"1a"`, `"+3"`, `"1e2"`) fails the integer regex and returns `"Invalid input. Enter a whole number from 1 to 6."`.

### 7. How the Winning and Reset Mechanisms Work

- **Winning:** `hasWon` is derived in `App.jsx` as `const hasWon = position === WIN_SQUARE;` (`100`).
  - `handleMoveSubmit` starts with `if (hasWon) { return; }` as a defensive guard.
  - `GameControls` sets `disabled={hasWon}` on both the `<input>` and the `<button type="submit">`.
  - `GameStatus` renders the `.status-banner--win` notification when `hasWon` is true.
- **Reset:** Clicking `Reset Game` invokes `handleReset()` in `App.jsx`, which resets `position` to `START_SQUARE` (`1`), `inputValue` to `""`, `validationError` to `""`, and `moveHistory` to `[]`. Because `hasWon` is derived from `position`, setting `position` back to `1` automatically re-enables the input and `Move` button and clears the win banner.

---

## 3. React Concepts

### Hooks Used

Only two standard React hooks are used across the entire codebase:

1. **`useState` (in `src/App.jsx`):**
   - `const [position, setPosition] = useState(START_SQUARE);` — tracks the player's current square (`1..100`).
   - `const [inputValue, setInputValue] = useState('');` — makes the move text box a **controlled input**.
   - `const [validationError, setValidationError] = useState('');` — stores the current validation error message (or `''` when valid).
   - `const [moveHistory, setMoveHistory] = useState([]);` — stores chronological move records (newest first) for status feedback and the recent moves list.
2. **`useMemo` (in `src/App.jsx` and `src/components/GameBoard.jsx`):**
   - In `App.jsx`: memoizes `transitionsMap`, `ladders`, and `snakes` with empty dependency arrays `[]` so the `Map` and filtered legend arrays are created once on mount instead of every re-render.
   - In `GameBoard.jsx`: memoizes `rows` (`generateBoardRows()`) and `connectors` (`SNAKES_LADDERS.map(...)`) with `[]` so the 10×10 board matrix and SVG coordinate geometry are computed once on mount.

*(Hooks such as `useEffect`, `useRef`, and `useContext` are intentionally not used because there are no external side effects, imperative DOM manipulations, or deep prop-drilling trees.)*

### State Management

- **Lifted State:** All mutable game state lives in `App.jsx` because multiple sibling branches (`GameBoard`, `PositionDisplay`, `GameControls`, `GameStatus`) must stay synchronized whenever a move or reset occurs.
- **Derived State (No Redundant State):** `hasWon` (`position === WIN_SQUARE`), `lastMove` (`moveHistory[0] ?? null`), `convertedLabel` (in `PositionDisplay`), and `isCurrentPosition` (in `GameBoard`) are computed directly during render from existing state/props rather than stored in separate `useState` variables that could fall out of sync.
- **Immutable State Updates:** `setMoveHistory((prev) => [{ ...result, id: ..., moveNumber }, ...prev])` uses a functional updater and array spread to prepend new move entries without mutating `prev`.

### Component Communication

- **Parent → Child:** Passed via explicit props (`currentPosition`, `transitionsMap`, `position`, `inputValue`, `validationError`, `hasWon`, `moveCount`, `lastMove`, `moveHistory`).
- **Child → Parent:** `GameControls` accepts callback props (`onInputChange`, `onMoveSubmit`, `onReset`) and invokes them when the user types, submits the form, or clicks Reset.
- **Reusability:** Presentational components (`BoardCell`, `PlayerPawn`, `PositionDisplay`, `GameStatus`, `GameControls`) hold zero game state of their own and can be tested or reused independently by passing props.

### Event Handling

- **Form Submission (`GameControls.jsx`):**
  ```jsx
  const handleSubmit = (event) => {
    event.preventDefault();
    onMoveSubmit();
  };
  ```
  Using `<form onSubmit={handleSubmit} noValidate>` supports both clicking the `Move` button and pressing `Enter` in the text input. `event.preventDefault()` prevents a full-page browser reload, and `noValidate` disables inconsistent native HTML validation popups so `validateMoveInput` handles all validation uniformly.
- **Controlled Input Change (`GameControls.jsx` & `App.jsx`):**
  `onChange={(event) => onInputChange(event.target.value)}` passes the raw input string up to `handleInputChange`, which updates `inputValue` and clears any stale `validationError` immediately as the user starts correcting their input.
- **Button Click (`GameControls.jsx`):**
  The `Reset Game` button uses `type="button"` (so it does not accidentally submit the form) and `onClick={onReset}`.

---

## 4. Important Functions

### `generateBoardRows()` — `src/utils/gameLogic.js`
- **Purpose:** Produces the 10×10 matrix of square numbers in top-to-bottom visual order with serpentine left/right alternation.
- **Parameters:** None (uses `BOARD_SIZE = 10`).
- **Return Value:** `number[][]` (10 arrays of 10 numbers, `rows[0][0] === 100`, `rows[9][0] === 1`).
- **Execution Flow:** Iterates `rowFromTop` (`0..9`), calculates `rowFromBottom`, determines direction via `rowFromBottom % 2 === 0`, fills 10 columns, and pushes each row.

```js
export function generateBoardRows() {
  const rows = [];

  for (let rowFromTop = 0; rowFromTop < BOARD_SIZE; rowFromTop += 1) {
    const rowFromBottom = BOARD_SIZE - 1 - rowFromTop;
    const rowStart = rowFromBottom * BOARD_SIZE + 1;
    const isLeftToRight = rowFromBottom % 2 === 0;
    const row = [];

    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const square = isLeftToRight
        ? rowStart + col
        : rowStart + (BOARD_SIZE - 1 - col);
      row.push(square);
    }

    rows.push(row);
  }

  return rows;
}
```

### `getSquareCoordinates(square)` — `src/utils/gameLogic.js`
- **Purpose:** Converts a square index (`1..100`) to 0-indexed grid coordinates and percentage center coordinates for SVG overlays.
- **Parameters:** `square` (`number`, integer `1..100`).
- **Return Value:** `{ row: number, col: number, xPercent: number, yPercent: number }`.
- **Execution Flow:** Validates integer bounds (`1..100`), computes `rowFromBottom`, `rowFromTop`, `offsetInRow`, flips `col` on odd rows, and returns grid indices plus cell center percentages.

```js
export function getSquareCoordinates(square) {
  if (!Number.isInteger(square) || square < 1 || square > TOTAL_SQUARES) {
    throw new RangeError(`Square must be an integer between 1 and ${TOTAL_SQUARES}. Received: ${square}`);
  }

  const rowFromBottom = Math.floor((square - 1) / BOARD_SIZE);
  const rowFromTop = BOARD_SIZE - 1 - rowFromBottom;
  const offsetInRow = (square - 1) % BOARD_SIZE;
  const col = rowFromBottom % 2 === 0
    ? offsetInRow
    : BOARD_SIZE - 1 - offsetInRow;

  return {
    row: rowFromTop,
    col,
    xPercent: (col + 0.5) * (100 / BOARD_SIZE),
    yPercent: (rowFromTop + 0.5) * (100 / BOARD_SIZE),
  };
}
```

### `getSnakesAndLaddersMap(entries = SNAKES_LADDERS)` — `src/utils/gameLogic.js`
- **Purpose:** Builds an $O(1)$ lookup `Map` of all snake and ladder transitions keyed by source square.
- **Parameters:** `entries` (optional `Array<[number, number]>`, defaults to `SNAKES_LADDERS`).
- **Return Value:** `Map<number, { from: number, to: number, type: 'ladder' | 'snake' }>`.
- **Execution Flow:** Loops through `[from, to]` pairs, classifies `to > from ? 'ladder' : 'snake'`, and stores each record under key `from`.

```js
export function getSnakesAndLaddersMap(entries = SNAKES_LADDERS) {
  const map = new Map();

  for (const [from, to] of entries) {
    map.set(from, {
      from,
      to,
      type: to > from ? 'ladder' : 'snake',
    });
  }

  return map;
}
```

### `validateMoveInput(rawValue)` — `src/utils/gameLogic.js`
- **Purpose:** Validates user-entered move text so only whole numbers `1` through `6` are accepted.
- **Parameters:** `rawValue` (`string`).
- **Return Value:** `{ isValid: boolean, value: number | null, error: string }`.
- **Execution Flow:** Trims string → rejects empty → rejects decimals via regex → checks integer regex → rejects leading zeros → checks `1..6` range → rejects any other non-numeric input.

```js
export function validateMoveInput(rawValue) {
  const trimmed = typeof rawValue === 'string' ? rawValue.trim() : '';

  if (trimmed.length === 0) {
    return {
      isValid: false,
      value: null,
      error: `Please enter a whole number from ${MIN_MOVE} to ${MAX_MOVE}.`,
    };
  }

  if (/^-?(?:\d+\.\d*|\.\d+)$/.test(trimmed)) {
    return {
      isValid: false,
      value: null,
      error: `Decimals are not allowed. Enter a whole number from ${MIN_MOVE} to ${MAX_MOVE}.`,
    };
  }

  if (/^-?\d+$/.test(trimmed)) {
    if (/^-?0\d+$/.test(trimmed)) {
      return {
        isValid: false,
        value: null,
        error: `Invalid input. Enter a whole number from ${MIN_MOVE} to ${MAX_MOVE} without leading zeros.`,
      };
    }

    const parsed = Number.parseInt(trimmed, 10);
    if (parsed < MIN_MOVE || parsed > MAX_MOVE) {
      return {
        isValid: false,
        value: null,
        error: `Value must be between ${MIN_MOVE} and ${MAX_MOVE}.`,
      };
    }

    return { isValid: true, value: parsed, error: '' };
  }

  return {
    isValid: false,
    value: null,
    error: `Invalid input. Enter a whole number from ${MIN_MOVE} to ${MAX_MOVE}.`,
  };
}
```

### `calculateNextPosition(currentPosition, steps, transitionsMap)` — `src/utils/gameLogic.js`
- **Purpose:** Computes the new square after a valid move, clamping at `100` and resolving any snake or ladder.
- **Parameters:** `currentPosition` (`number`), `steps` (`number`), `transitionsMap` (optional `Map`, defaults to `getSnakesAndLaddersMap()`).
- **Return Value:** `{ previousPosition, steps, landedPosition, finalPosition, transition, wasClamped, hasWon }`.
- **Execution Flow:** Adds `steps`, checks overshoot (`rawTarget > 100`), clamps `landedPosition` with `Math.min`, checks `transitionsMap.get(landedPosition)`, resolves `finalPosition`, and determines `hasWon`.

```js
export function calculateNextPosition(
  currentPosition,
  steps,
  transitionsMap = getSnakesAndLaddersMap(),
) {
  const rawTarget = currentPosition + steps;
  const wasClamped = rawTarget > WIN_SQUARE;
  const landedPosition = Math.min(WIN_SQUARE, rawTarget);
  const transition = transitionsMap.get(landedPosition) ?? null;
  const finalPosition = transition ? transition.to : landedPosition;

  return {
    previousPosition: currentPosition,
    steps,
    landedPosition,
    finalPosition,
    transition,
    wasClamped,
    hasWon: finalPosition === WIN_SQUARE,
  };
}
```

### `formatPositionLabel(position)` — `src/utils/gameLogic.js`
- **Purpose:** Applies FizzBuzz-style divisibility rules to convert a square number into its display string.
- **Parameters:** `position` (`number`).
- **Return Value:** `string` (e.g., `'1'`, `'foo'`, `'huzz'`, `'foo baz'`, `'foobar'`, `'foobar baz'`).
- **Execution Flow:** Validates positive integer → computes divisibility booleans for `3, 4, 5, 7, 9` → applies special `3 & 5` (`'foobar'`) or ordered combination with `9` superseding `3` → joins with `' '` or falls back to `String(position)`.

```js
export function formatPositionLabel(position) {
  if (!Number.isInteger(position) || position < 1) {
    return String(position);
  }

  const div3 = position % 3 === 0;
  const div4 = position % 4 === 0;
  const div5 = position % 5 === 0;
  const div7 = position % 7 === 0;
  const div9 = position % 9 === 0;

  const words = [];

  if (div3 && div5) {
    words.push('foobar');
    if (div4) words.push('baz');
    if (div7) words.push('jazz');
    if (div9) words.push('huzz');
  } else {
    if (div3 && !div9) words.push('foo');
    if (div4) words.push('baz');
    if (div5) words.push('bar');
    if (div7) words.push('jazz');
    if (div9) words.push('huzz');
  }

  return words.length > 0 ? words.join(' ') : String(position);
}
```

### `handleInputChange`, `handleMoveSubmit`, `handleReset` — `src/App.jsx`
- **`handleInputChange(nextValue)`:** Updates `inputValue` and clears `validationError` if one was active so error feedback disappears as soon as the user edits the input.
- **`handleMoveSubmit()`:** Guards against moves after `hasWon`, calls `validateMoveInput(inputValue)`, sets `validationError` on failure, otherwise computes `calculateNextPosition`, updates `position`, prepends the move record to `moveHistory`, and resets `inputValue` and `validationError`.
- **`handleReset()`:** Restores `position` to `START_SQUARE` (`1`), clears `inputValue` and `validationError`, and empties `moveHistory`.

```js
const handleMoveSubmit = () => {
  if (hasWon) {
    return;
  }

  const validation = validateMoveInput(inputValue);
  if (!validation.isValid) {
    setValidationError(validation.error);
    return;
  }

  const result = calculateNextPosition(
    position,
    validation.value,
    transitionsMap,
  );

  const moveNumber = moveHistory.length + 1;
  setPosition(result.finalPosition);
  setMoveHistory((prev) => [
    {
      ...result,
      id: `${moveNumber}-${result.finalPosition}`,
      moveNumber,
    },
    ...prev,
  ]);
  setInputValue('');
  setValidationError('');
};
```

---

## 5. Technical Decisions

### Why This Architecture Was Chosen
- **Separation of Game Logic and UI:** Putting all board math, validation, movement, and FizzBuzz logic in `src/utils/gameLogic.js` allows unit testing directly with Node (`node --test`) without needing a DOM or React renderer, and keeps React components concise and focused on presentation.
- **Minimal Dependencies:** Only `react`, `react-dom`, `vite`, and `@vitejs/plugin-react` are installed. Using Node 20's built-in `node:test` runner avoids adding heavy test dependencies (such as Jest or Vitest) while keeping `npm install` fast and deterministic.
- **`Map` Lookup for Transitions:** Converting `SNAKES_LADDERS` into a `Map` provides $O(1)$ lookups during both 100-cell board rendering and move resolution instead of scanning the array with `.find()` every time.
- **Controlled `type="text"` Input with `inputMode="numeric"`:** Browser `<input type="number">` fields vary across browsers (e.g., allowing `e`, silently returning `""` for invalid strings like `"1a"`, or rendering spinner arrows). Using `type="text"` gives full control over raw user input so `validateMoveInput` can detect and display explicit error messages for decimals, letters, `0`, and `> 6`, while `inputMode="numeric"` still brings up a numeric keypad on mobile devices.
- **SVG Overlay with Normalized `viewBox="0 0 100 100"`:** Drawing snake curves (`<path>`) and dashed ladder lines (`<line>`) in a `0..100` coordinate system decouples vector graphics from pixel screen dimensions, so connectors remain aligned at any responsive board width.
- **Explicit Empty PostCSS Config in `vite.config.js`:** Setting `css: { postcss: { plugins: [] } }` prevents Vite from walking up parent filesystem directories searching for external `postcss.config.*` or `package.json` files.

### Potential Limitations and Edge Cases
1. **Single-Hop Transitions Only:** `calculateNextPosition` checks `transitionsMap` once on `landedPosition`. In the provided `SNAKES_LADDERS` dataset, all source squares and destination squares are disjoint, so single-hop resolution is exact. If custom data ever chained a ladder destination into another snake/ladder source, a `while` loop with a visited `Set` (to prevent infinite loops) would be needed.
2. **Position Replacement Precedence (`45`, `60`, `90`):** `formatPositionLabel` treats `div3 && div5` as `'foobar'` and still appends applicable `'baz'` (`4`), `'jazz'` (`7`), or `'huzz'` (`9`), producing `'foobar baz'` for `60` and `'foobar huzz'` for `45` and `90`. Another valid interpretation of the specification could render `60` as `'foo baz bar'` (restricting `'foobar'` strictly to numbers with only `3` and `5`), or let `9` override `3` even on `45`/`90` (`'bar huzz'`). Keeping this logic isolated in `formatPositionLabel` makes it trivial to adjust if business rules change.
3. **No Persistence Across Page Reloads:** Game state resides strictly in React memory (`useState`), so refreshing the page resets the game to square `1`. Adding `localStorage` sync via `useEffect` would be straightforward if persistence were desired.
4. **No Step-by-Step Pawn Animation or Keyboard Arrow Shortcuts:** Moving advances the pawn immediately from the old square to the final square (which matches the requirement to update the pawn position immediately without excessive animations).
5. **Unbounded `moveHistory` Array in Long Sessions:** `moveHistory` stores every move in memory (while `GameStatus` slices the top 5 for display). In realistic single-player games this is negligible, though a very long session of thousands of snake loops would grow the array linearly.

---

## 6. Testing Documentation

### Tests Actually Executed and Verified

1. **Automated Unit Tests (`npm test` → `node --test src/utils/gameLogic.test.js`) — Passed (6/6):**
   - *Board numbering:* Verifies 10×10 dimensions, `rows[0][0] === 100`, `rows[0][9] === 91`, `rows[9][0] === 1`, `rows[9][9] === 10`, row `8` (`20..11`), row `7` (`21..30`), and uniqueness of all numbers `1..100`.
   - *Coordinate mapping:* Verifies `(row, col)` output of `getSquareCoordinates` for corners and row transitions (`1`, `10`, `11`, `20`, `100`).
   - *Snakes & Ladders classification:* Verifies all 10 entries in `getSnakesAndLaddersMap()` (5 `'ladder'`, 5 `'snake'`) match exact `[from, to]` pairs.
   - *Move calculation:* Verifies normal moves (`1 + 2 = 3`), ladder teleport (`1 + 1 = 2 → 38`), snake teleport (`12 + 4 = 16 → 6` and `95 + 4 = 99 → 80`), exact win (`94 + 6 = 100`), and clamped win (`97 + 6 → 100`, `wasClamped: true`, `hasWon: true`).
   - *Input validation:* Verifies `'1'`..`'6'` and `' 4 '` succeed, and rejects `''`, `'   '`, `'0'`, `'-1'`, `'7'`, `'10'`, `'1.5'`, `'2.0'`, `'.5'`, `'3.'`, `'abc'`, `'1a'`, `'+3'`, `'03'`, `'1e2'`.
   - *Position replacement rules:* Verifies prompt examples (`1`, `3`, `4`, `5`, `7`, `9`, `12`, `15`, `20`) and additional combinations (`2`, `18`, `21`, `25`, `28`, `30`, `35`, `36`, `45`, `60`, `63`, `84`, `98`, `100`).

2. **Component Rendering Verification (`react-dom/server` `renderToStaticMarkup` via Vite `ssrLoadModule`) — Passed:**
   - Verified rendered `<App />` outputs 100 `data-square` cells in exact top-left `100` to bottom-right `10` order.
   - Verified all 5 ladders render with `board-cell-destination--ladder` (`↑ {to}`) and all 5 snakes render with `board-cell-destination--snake` (`↓ {to}`) inside their exact source cells.
   - Verified initial pawn renders inside square `1` and `PositionDisplay` appears after `GameBoard` in DOM order showing `Square 1` and `1`.
   - Verified `PositionDisplay`, `GameControls` (disabled controls on `hasWon`, `role="alert"` on error), and `GameStatus` (win banner) render expected markup.

3. **Build, Dev Server, and Standalone ZIP Verification — Passed:**
   - `npm run build` produced `dist/index.html`, CSS, and JS bundles cleanly.
   - `npm run dev` served `index.html` cleanly at `http://localhost:5173/`.
   - Extracting `snakes-and-ladders.zip` into a clean directory and running `npm test`, `npm ci --offline`, and `npm run build` succeeded with exit code `0`.

### Recommended Tests (Not Executed in Automated Live Browser)

Because Chrome remote debugging (`DevToolsActivePort`) was unavailable in the environment, **interactive browser E2E and visual layout checks were not executed in a live Chrome window**. The following scenarios are recommended for manual verification or a Playwright/React Testing Library test suite:

| Scenario | Expected Result |
| :--- | :--- |
| **Interactive form submission via click & Enter** | Entering `1` and clicking `Move` (or pressing `Enter`) moves the pawn from `1 → 2 → 38`, clears the input box, and updates `GameStatus`. |
| **Interactive invalid input flow** | Submitting `0`, `7`, `2.5`, `abc`, or empty input displays `#move-error` (`role="alert"`), keeps the pawn unchanged, and clears the error once the user types again. |
| **Full playthrough to 100 & post-win lock** | Reaching/clamping at `100` shows the green win banner, disables the input and `Move` button, and updates `PositionDisplay` to `Square 100` / `baz bar`. |
| **Reset Game interaction** | Clicking `Reset Game` after winning (or mid-game) moves the pawn back to `1`, clears `Move` history, and re-enables the controls. |
| **Desktop & mobile visual layout** | At `1280×800` (2-column) and `375×812` (single-column), no horizontal overflow occurs, square numbers and red/green destinations remain legible, and `PlayerPawn` stays centered inside the active square. |
| **Browser console check** | Zero runtime warnings or uncaught errors in DevTools Console across all moves and resets. |

---

## 7. Interview Preparation

### 1. Why did you separate `gameLogic.js` from the React components?
**Answer:** Separating pure game rules (`generateBoardRows`, `calculateNextPosition`, `validateMoveInput`, `formatPositionLabel`) into `src/utils/gameLogic.js` keeps UI components focused solely on rendering and user events. It also lets us unit-test every rule directly with Node's `node:test` runner without mounting React components or mocking a browser DOM.

### 2. Walk through the math behind your 10×10 serpentine board generation.
**Answer:** CSS Grid fills cells top-to-bottom, left-to-right, whereas square `1` must sit at bottom-left (`rowFromTop = 9, col = 0`) and `100` at top-left (`rowFromTop = 0, col = 0`). In `generateBoardRows()`, for each `rowFromTop` (`0..9`), we compute `rowFromBottom = 9 - rowFromTop` and `rowStart = rowFromBottom * 10 + 1`. When `rowFromBottom` is even (`0, 2, 4, 6, 8`), numbers run left-to-right (`rowStart + col`). When `rowFromBottom` is odd (`1, 3, 5, 7, 9`), numbers run right-to-left (`rowStart + (9 - col)`).

### 3. What is the time and space complexity of `generateBoardRows()` and `getSquareCoordinates()`?
**Answer:** For a board of size $N \times N$ ($N = 10$, total squares $S = N^2 = 100$):
- `generateBoardRows()` runs in **$O(N^2)$** time and **$O(N^2)$** space, iterating each of the 100 cells once. Because it is wrapped in `useMemo(..., [])` in `GameBoard.jsx`, it only runs once on initial mount.
- `getSquareCoordinates(square)` runs in **$O(1)$** time and **$O(1)$** space using arithmetic (`/`, `%`, `Math.floor`) without looping.

### 4. How do you map a square number back to SVG `(x, y)` coordinates for drawing snakes and ladders?
**Answer:** `getSquareCoordinates(square)` uses `square - 1` so indices are 0-based (`0..99`). `rowFromBottom = Math.floor((square - 1) / 10)` gives the row from the bottom, `rowFromTop = 9 - rowFromBottom` gives the visual row, and `offsetInRow = (square - 1) % 10` gives the offset along the serpentine path (inverted as `9 - offsetInRow` on odd `rowFromBottom`). Adding `0.5` and multiplying by `10` (`100 / BOARD_SIZE`) yields the cell center in the SVG's `0..100` `viewBox`.

### 5. Why did you convert `SNAKES_LADDERS` into a JavaScript `Map` instead of searching the array on each move?
**Answer:** `getSnakesAndLaddersMap` builds a `Map` keyed by the source square `from` in $O(K)$ time once on mount (via `useMemo` in `App.jsx`), where $K = 10$ is the number of transitions. After that, both `GameBoard` (looking up each of the 100 cells) and `calculateNextPosition` perform lookups in **$O(1)$** average time via `transitionsMap.get(square)`.

### 6. How does `App.jsx` manage state, and why are `hasWon` and `lastMove` not stored in `useState`?
**Answer:** `App.jsx` stores only the minimal state in `useState`: `position`, `inputValue`, `validationError`, and `moveHistory`. Both `hasWon` (`position === WIN_SQUARE`) and `lastMove` (`moveHistory[0] ?? null`) are **derived state** computed directly during render. Avoiding duplicate `useState` flags prevents impossible or out-of-sync states (for example, `position` resetting to `1` while `hasWon` accidentally remains `true`).

### 7. Why is `useMemo` used in `App.jsx` and `GameBoard.jsx`, and why is `useEffect` not used anywhere?
**Answer:** `useMemo` with an empty dependency array `[]` memoizes static derived data (`transitionsMap`, `ladders`, `snakes`, `rows`, `connectors`) so those allocations aren't repeated on every keystroke or move render. `useEffect` isn't needed because all state updates happen synchronously inside event handlers (`handleInputChange`, `handleMoveSubmit`, `handleReset`) and there are no timers, network calls, or browser storage subscriptions.

### 8. Why did you use `<input type="text" inputMode="numeric">` instead of `<input type="number">`?
**Answer:** Native `<input type="number">` inputs have inconsistent browser behaviors: some allow characters like `e`, `+`, or `.` while reporting `event.target.value` as `""` when invalid, making it impossible to distinguish empty input from invalid characters like `"1e2"` or `"abc"`. A controlled `type="text"` input preserves the exact user string so `validateMoveInput` can show targeted error messages, while `inputMode="numeric"` still hints mobile OSes to show a numeric keypad.

### 9. Walk through all edge cases handled by `validateMoveInput`.
**Answer:** It trims whitespace (`" 4 "` → valid `4`), rejects empty/whitespace-only strings, rejects decimal formats (`"1.5"`, `"2.0"`, `".5"`, `"3."`), rejects leading zeros (`"03"`, `"-01"`), rejects integers outside `1..6` (`"0"`, `"-1"`, `"7"`, `"10"`), and rejects non-numeric/scientific/sign strings (`"abc"`, `"1a"`, `"+3"`, `"1e2"`).

### 10. How did you handle the FizzBuzz position rule for square `9` vs square `3` and square `15` vs square `60`?
**Answer:** Because every multiple of `9` is also divisible by `3`, emitting both `'foo'` and `'huzz'` would make square `9` render `'foo huzz'` instead of `'huzz'`. Therefore `formatPositionLabel` checks `if (div3 && !div9) words.push('foo')`, so `9` and `18` output `'huzz'` and `36` outputs `'baz huzz'`. For `3` and `5` together, it emits `'foobar'` first and then checks `4`, `7`, and `9` (`15` → `'foobar'`, `60` → `'foobar baz'`, `45` → `'foobar huzz'`).

### 11. What happens when the player is on square `97` and moves `6`? What if they are on `95` and move `4`?
**Answer:**
- On `97 + 6`: `rawTarget` is `103`. `calculateNextPosition` clamps `landedPosition` to `Math.min(100, 103) = 100` (`wasClamped: true`), finds no snake/ladder on `100`, sets `finalPosition = 100`, and sets `hasWon = true`.
- On `95 + 4`: `landedPosition` is `99`, which matches the snake `[99, 80]`. The pawn automatically teleports to `80` (`hasWon: false`).

### 12. How do you prevent further moves after the player wins, and how does Reset work?
**Answer:** Prevention works at two layers: visually/interactively via `disabled={hasWon}` on the input and `Move` button in `GameControls.jsx`, and defensively via an early return `if (hasWon) return;` inside `handleMoveSubmit` in `App.jsx`. Clicking `Reset Game` invokes `handleReset`, which restores `position` to `1`, clears `inputValue` and `validationError`, and resets `moveHistory` to `[]`.

### 13. Why does `GameControls.jsx` wrap the input and Move button in a `<form noValidate>`?
**Answer:** Wrapping them in `<form onSubmit={handleSubmit}>` lets users trigger a move either by clicking `Move` or pressing `Enter` in the text box. `event.preventDefault()` stops the browser from reloading the page, and `noValidate` suppresses default browser tooltips so our custom accessible error message (`role="alert"` + `aria-describedby="move-error"`) is always used.

### 14. How is accessibility (a11y) handled in this application?
**Answer:** Each `BoardCell` has a descriptive `aria-label` (square number, ladder/snake destination, and current position), `PlayerPawn` uses `role="img"` and `aria-label`, `PositionDisplay` uses `aria-live="polite"` so screen readers announce position updates, `GameControls` links the input to its hint/error via `aria-describedby` and `aria-invalid` with `role="alert"` on errors, and the decorative SVG overlay has `aria-hidden="true"`.

### 15. How do you ensure the SVG connector lines stay aligned with cells on both desktop and mobile?
**Answer:** `.board-frame` enforces `aspect-ratio: 1 / 1` and `position: relative`, while `.board-overlay-svg` uses `position: absolute; inset: 0; width: 100%; height: 100%; viewBox="0 0 100 100"`. Because `.board-grid` divides the exact same square container into `repeat(10, minmax(0, 1fr))` rows and columns, every cell occupies exactly 10%×10% of the frame, matching the `(col + 0.5) * 10` and `(row + 0.5) * 10` SVG coordinates at any viewport size.

### 16. What is the purpose of `key={square}` in `GameBoard.jsx` and `key={entry.id}` in `GameStatus.jsx`?
**Answer:** React uses `key` to match list items across renders. In `GameBoard.jsx`, `square` (`1..100`) is unique and stable, so React reuses all 100 `BoardCell` nodes and only updates props on the old and new player cells. In `GameStatus.jsx`, `moveHistory` is prepended (items shift indices on every move), so using `entry.id` (`${moveNumber}-${result.finalPosition}`) instead of array index prevents React from mis-reconciling list items.

### 17. Why does `App.jsx` use a functional state updater `setMoveHistory((prev) => ...)`?
**Answer:** Functional updaters receive the guaranteed latest state `prev` rather than closing over a potentially stale render variable. It's a best practice whenever new state depends on previous state, especially under React 18 `<StrictMode>` or batched updates.

### 18. What happens if `SNAKES_LADDERS` had a chained transition (e.g., `[2, 16]` followed by `[16, 6]`)? How would you update `calculateNextPosition`?
**Answer:** Currently `calculateNextPosition` performs a single lookup on `landedPosition`, which is accurate because all 10 source and destination squares in `SNAKES_LADDERS` are disjoint. To support chained transitions safely, I would replace the single `.get()` with a `while` loop that follows `transitionsMap.get(current)` while tracking visited squares in a `Set` to guard against infinite cycles.

### 19. Why did `vite.config.js` include `css: { postcss: { plugins: [] } }`?
**Answer:** Without an inline PostCSS configuration in the project root, Vite's PostCSS config loader walks up parent directories looking for `postcss.config.*` or `package.json`. Providing an empty `plugins: []` config inside `vite.config.js` keeps Vite self-contained within the project directory and avoids permission or unintended config-inheritance issues from parent folders.

### 20. If you were asked to add a "Roll Dice" animation or multi-player mode next, how would your current architecture support it?
**Answer:**
- **Dice Roll:** You could add a "Roll Random (1–6)" button in `GameControls` that generates `Math.floor(Math.random() * 6) + 1` and passes it straight into the existing `calculateNextPosition` pipeline—zero changes to `gameLogic.js` required.
- **Multi-Player Mode:** In `App.jsx`, `position` (a single number) would become an array of player positions (e.g., `players: [{ id, position }]`) plus `currentPlayerIndex`, `BoardCell` would accept an array of pawns occupying that square, and `calculateNextPosition` would remain reusable per active player without rewriting core movement or validation logic.
