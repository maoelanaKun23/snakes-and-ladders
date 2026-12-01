import { useMemo } from 'react';
import { SNAKES_LADDERS } from '../constants/boardConfig.js';
import {
  generateBoardRows,
  getSquareCoordinates,
} from '../utils/gameLogic.js';
import BoardCell from './BoardCell.jsx';

export default function GameBoard({ currentPosition, transitionsMap }) {
  const rows = useMemo(() => generateBoardRows(), []);

  const connectors = useMemo(
    () =>
      SNAKES_LADDERS.map(([from, to]) => {
        const start = getSquareCoordinates(from);
        const end = getSquareCoordinates(to);
        const type = to > from ? 'ladder' : 'snake';
        return {
          from,
          to,
          type,
          x1: start.xPercent,
          y1: start.yPercent,
          x2: end.xPercent,
          y2: end.yPercent,
        };
      }),
    [],
  );

  return (
    <section className="board-wrapper" aria-label="Snakes and Ladders 10 by 10 Board">
      <div className="board-frame">
        <svg
          className="board-overlay-svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {connectors.map(({ from, to, type, x1, y1, x2, y2 }) => {
            const isLadder = type === 'ladder';
            const midX = (x1 + x2) / 2;
            const midY = (y1 + y2) / 2;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const ctrlX = isLadder ? midX : midX + dy * 0.16;
            const ctrlY = isLadder ? midY : midY - dx * 0.16;

            return (
              <g key={`${from}-${to}`}>
                {isLadder ? (
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    className="connector-line connector-line--ladder"
                  />
                ) : (
                  <path
                    d={`M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${x2} ${y2}`}
                    className="connector-line connector-line--snake"
                  />
                )}
                <circle
                  cx={x1}
                  cy={y1}
                  r="1.1"
                  className={`connector-dot connector-dot--${type}`}
                />
                <circle
                  cx={x2}
                  cy={y2}
                  r="0.9"
                  className={`connector-dot connector-dot--${type}-end`}
                />
              </g>
            );
          })}
        </svg>

        <div className="board-grid" role="grid" aria-label="Game squares 1 to 100">
          {rows.map((row, rowIndex) =>
            row.map((square, colIndex) => (
              <BoardCell
                key={square}
                square={square}
                transition={transitionsMap.get(square) ?? null}
                isCurrentPosition={currentPosition === square}
                isAlternateTile={(rowIndex + colIndex) % 2 === 1}
              />
            )),
          )}
        </div>
      </div>
    </section>
  );
}
