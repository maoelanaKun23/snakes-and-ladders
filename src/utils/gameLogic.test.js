import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SNAKES_LADDERS,
  START_SQUARE,
  WIN_SQUARE,
} from '../constants/boardConfig.js';
import {
  calculateNextPosition,
  formatPositionLabel,
  generateBoardRows,
  getSnakesAndLaddersMap,
  getSquareCoordinates,
  validateMoveInput,
} from './gameLogic.js';

test('Board numbering follows 10x10 serpentine order from 1 (bottom-left) to 100 (top-left)', () => {
  const rows = generateBoardRows();

  assert.equal(rows.length, 10);
  rows.forEach((row) => assert.equal(row.length, 10));

  // Top-left is 100, top-right is 91 (right-to-left)
  assert.equal(rows[0][0], 100);
  assert.equal(rows[0][9], 91);

  // Bottom-left is 1, bottom-right is 10 (left-to-right)
  assert.equal(rows[9][0], 1);
  assert.equal(rows[9][9], 10);

  // Second row from bottom: 20 on left, 11 on right
  assert.equal(rows[8][0], 20);
  assert.equal(rows[8][9], 11);

  // Third row from bottom: 21 on left, 30 on right
  assert.equal(rows[7][0], 21);
  assert.equal(rows[7][9], 30);

  // Verify every square 1..100 appears exactly once
  const flattened = rows.flat().sort((a, b) => a - b);
  assert.deepEqual(
    flattened,
    Array.from({ length: 100 }, (_, index) => index + 1),
  );
});

test('Square coordinate mapping matches serpentine grid corners', () => {
  assert.deepEqual(
    { row: getSquareCoordinates(1).row, col: getSquareCoordinates(1).col },
    { row: 9, col: 0 },
  );
  assert.deepEqual(
    { row: getSquareCoordinates(10).row, col: getSquareCoordinates(10).col },
    { row: 9, col: 9 },
  );
  assert.deepEqual(
    { row: getSquareCoordinates(11).row, col: getSquareCoordinates(11).col },
    { row: 8, col: 9 },
  );
  assert.deepEqual(
    { row: getSquareCoordinates(20).row, col: getSquareCoordinates(20).col },
    { row: 8, col: 0 },
  );
  assert.deepEqual(
    { row: getSquareCoordinates(100).row, col: getSquareCoordinates(100).col },
    { row: 0, col: 0 },
  );
});

test('All 10 snakes and ladders are classified accurately', () => {
  const map = getSnakesAndLaddersMap();
  assert.equal(map.size, 10);
  assert.equal(SNAKES_LADDERS.length, 10);

  // Ladders (to > from)
  assert.deepEqual(map.get(2), { from: 2, to: 38, type: 'ladder' });
  assert.deepEqual(map.get(7), { from: 7, to: 14, type: 'ladder' });
  assert.deepEqual(map.get(8), { from: 8, to: 31, type: 'ladder' });
  assert.deepEqual(map.get(15), { from: 15, to: 26, type: 'ladder' });
  assert.deepEqual(map.get(28), { from: 28, to: 84, type: 'ladder' });

  // Snakes (to < from)
  assert.deepEqual(map.get(16), { from: 16, to: 6, type: 'snake' });
  assert.deepEqual(map.get(40), { from: 40, to: 11, type: 'snake' });
  assert.deepEqual(map.get(62), { from: 62, to: 19, type: 'snake' });
  assert.deepEqual(map.get(64), { from: 64, to: 60, type: 'snake' });
  assert.deepEqual(map.get(99), { from: 99, to: 80, type: 'snake' });
});

test('Move calculation handles normal steps, ladders, snakes, and clamping at 100', () => {
  const map = getSnakesAndLaddersMap();

  // Ladder: 1 + 1 = 2 -> 38
  const ladderMove = calculateNextPosition(START_SQUARE, 1, map);
  assert.equal(ladderMove.landedPosition, 2);
  assert.equal(ladderMove.finalPosition, 38);
  assert.equal(ladderMove.transition?.type, 'ladder');
  assert.equal(ladderMove.hasWon, false);

  // Snake: 12 + 4 = 16 -> 6
  const snakeMove = calculateNextPosition(12, 4, map);
  assert.equal(snakeMove.landedPosition, 16);
  assert.equal(snakeMove.finalPosition, 6);
  assert.equal(snakeMove.transition?.type, 'snake');
  assert.equal(snakeMove.hasWon, false);

  // Normal move: 1 + 2 = 3
  const normalMove = calculateNextPosition(START_SQUARE, 2, map);
  assert.equal(normalMove.finalPosition, 3);
  assert.equal(normalMove.transition, null);

  // Clamp beyond 100: 97 + 6 -> 100 (win)
  const clampedWin = calculateNextPosition(97, 6, map);
  assert.equal(clampedWin.landedPosition, WIN_SQUARE);
  assert.equal(clampedWin.finalPosition, WIN_SQUARE);
  assert.equal(clampedWin.wasClamped, true);
  assert.equal(clampedWin.hasWon, true);

  // Exact win: 94 + 6 -> 100
  const exactWin = calculateNextPosition(94, 6, map);
  assert.equal(exactWin.finalPosition, WIN_SQUARE);
  assert.equal(exactWin.wasClamped, false);
  assert.equal(exactWin.hasWon, true);

  // Landing on 99 drops to 80 via snake instead of winning
  const snake99 = calculateNextPosition(95, 4, map);
  assert.equal(snake99.landedPosition, 99);
  assert.equal(snake99.finalPosition, 80);
  assert.equal(snake99.hasWon, false);
});

test('validateMoveInput accepts 1..6 and rejects invalid values', () => {
  for (const valid of ['1', '2', '3', '4', '5', '6', ' 4 ']) {
    const res = validateMoveInput(valid);
    assert.equal(res.isValid, true, `Expected "${valid}" to be valid`);
    assert.equal(res.value, Number(valid.trim()));
    assert.equal(res.error, '');
  }

  const invalidInputs = [
    '',
    '   ',
    '0',
    '-1',
    '7',
    '10',
    '1.5',
    '2.0',
    '.5',
    '3.',
    'abc',
    '1a',
    '+3',
    '03',
    '1e2',
  ];

  for (const invalid of invalidInputs) {
    const res = validateMoveInput(invalid);
    assert.equal(res.isValid, false, `Expected "${invalid}" to be invalid`);
    assert.equal(res.value, null);
    assert.ok(res.error.length > 0);
  }
});

test('formatPositionLabel handles single rules, special 3&5 rule, combinations, and non-matching positions', () => {
  // Prompt examples
  assert.equal(formatPositionLabel(1), '1');
  assert.equal(formatPositionLabel(3), 'foo');
  assert.equal(formatPositionLabel(4), 'baz');
  assert.equal(formatPositionLabel(5), 'bar');
  assert.equal(formatPositionLabel(7), 'jazz');
  assert.equal(formatPositionLabel(9), 'huzz');
  assert.equal(formatPositionLabel(12), 'foo baz');
  assert.equal(formatPositionLabel(15), 'foobar');
  assert.equal(formatPositionLabel(20), 'baz bar');

  // Additional edge cases across 1..100
  assert.equal(formatPositionLabel(2), '2');
  assert.equal(formatPositionLabel(18), 'huzz');
  assert.equal(formatPositionLabel(21), 'foo jazz');
  assert.equal(formatPositionLabel(28), 'baz jazz');
  assert.equal(formatPositionLabel(30), 'foobar');
  assert.equal(formatPositionLabel(35), 'bar jazz');
  assert.equal(formatPositionLabel(36), 'baz huzz');
  assert.equal(formatPositionLabel(45), 'foobar huzz');
  assert.equal(formatPositionLabel(60), 'foobar baz');
  assert.equal(formatPositionLabel(63), 'jazz huzz');
  assert.equal(formatPositionLabel(84), 'foo baz jazz');
  assert.equal(formatPositionLabel(98), 'jazz');
  assert.equal(formatPositionLabel(25), 'bar');
  assert.equal(formatPositionLabel(100), 'baz bar');
});
