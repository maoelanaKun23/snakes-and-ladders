import {
  BOARD_SIZE,
  MAX_MOVE,
  MIN_MOVE,
  SNAKES_LADDERS,
  TOTAL_SQUARES,
  WIN_SQUARE,
} from '../constants/boardConfig.js';

/**
 * Generates a 10x10 matrix of square numbers ordered top-to-bottom, left-to-right,
 * following a serpentine pattern starting at 1 in the bottom-left and ending at 100
 * in the top-left.
 *
 * @returns {number[][]} 10 rows of 10 square numbers
 */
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

/**
 * Computes the visual grid coordinates (row/col 0-indexed from top-left)
 * and center percentage coordinates for a given square (1..100).
 *
 * @param {number} square
 * @returns {{ row: number, col: number, xPercent: number, yPercent: number }}
 */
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

/**
 * Builds a lookup map of snakes and ladders keyed by source square.
 * Destination > source => ladder; destination < source => snake.
 *
 * @param {Array<[number, number]>} [entries=SNAKES_LADDERS]
 * @returns {Map<number, { from: number, to: number, type: 'ladder' | 'snake' }>}
 */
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

/**
 * Validates the text input for a player move (whole numbers 1 through 6 only).
 *
 * @param {string} rawValue
 * @returns {{ isValid: boolean, value: number | null, error: string }}
 */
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
    // Reject leading zeros like "03" or "-0" so input strictly represents 1..6.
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

    return {
      isValid: true,
      value: parsed,
      error: '',
    };
  }

  return {
    isValid: false,
    value: null,
    error: `Invalid input. Enter a whole number from ${MIN_MOVE} to ${MAX_MOVE}.`,
  };
}

/**
 * Calculates the next player state after advancing by `steps`, clamping at 100,
 * and applying any snake or ladder transition at the landed square.
 *
 * @param {number} currentPosition
 * @param {number} steps
 * @param {Map<number, { from: number, to: number, type: 'ladder' | 'snake' }>} [transitionsMap]
 * @returns {{
 *   previousPosition: number,
 *   steps: number,
 *   landedPosition: number,
 *   finalPosition: number,
 *   transition: { from: number, to: number, type: 'ladder' | 'snake' } | null,
 *   wasClamped: boolean,
 *   hasWon: boolean
 * }}
 */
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

/**
 * Converts a board position into its FizzBuzz-style display string:
 * - Divisible by 3: "foo"
 * - Divisible by 4: "baz"
 * - Divisible by 5: "bar"
 * - Divisible by 7: "jazz"
 * - Divisible by 9: "huzz" (supersedes 3 -> "foo" when not combined as 3&5 "foobar")
 * - Special rule: divisible by both 3 and 5 -> "foobar"
 * - Other combinations combine applicable words in order [3, 4, 5, 7, 9]
 * - Otherwise returns the numerical position as a string
 *
 * @param {number} position
 * @returns {string}
 */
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
