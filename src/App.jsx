import { useMemo, useState } from 'react';
import {
  SNAKES_LADDERS,
  START_SQUARE,
  WIN_SQUARE,
} from './constants/boardConfig.js';
import {
  calculateNextPosition,
  getSnakesAndLaddersMap,
  validateMoveInput,
} from './utils/gameLogic.js';
import GameBoard from './components/GameBoard.jsx';
import PositionDisplay from './components/PositionDisplay.jsx';
import GameControls from './components/GameControls.jsx';
import GameStatus from './components/GameStatus.jsx';

export default function App() {
  const transitionsMap = useMemo(() => getSnakesAndLaddersMap(SNAKES_LADDERS), []);

  const [position, setPosition] = useState(START_SQUARE);
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState('');
  const [moveHistory, setMoveHistory] = useState([]);

  const hasWon = position === WIN_SQUARE;
  const lastMove = moveHistory[0] ?? null;

  const ladders = useMemo(
    () => SNAKES_LADDERS.filter(([from, to]) => to > from),
    [],
  );
  const snakes = useMemo(
    () => SNAKES_LADDERS.filter(([from, to]) => to < from),
    [],
  );

  const handleInputChange = (nextValue) => {
    setInputValue(nextValue);
    if (validationError) {
      setValidationError('');
    }
  };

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

  const handleReset = () => {
    setPosition(START_SQUARE);
    setInputValue('');
    setValidationError('');
    setMoveHistory([]);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1 className="app-title">Snakes &amp; Ladders</h1>
          <p className="app-subtitle">
            Single-player 10×10 serpentine board with automatic snake &amp; ladder transitions
          </p>
        </div>
      </header>

      <main className="app-layout">
        <div className="board-column">
          <GameBoard
            currentPosition={position}
            transitionsMap={transitionsMap}
          />
          <PositionDisplay position={position} />
        </div>

        <aside className="sidebar-column" aria-label="Game controls and info">
          <GameControls
            inputValue={inputValue}
            validationError={validationError}
            hasWon={hasWon}
            onInputChange={handleInputChange}
            onMoveSubmit={handleMoveSubmit}
            onReset={handleReset}
          />

          <GameStatus
            position={position}
            moveCount={moveHistory.length}
            lastMove={lastMove}
            hasWon={hasWon}
            moveHistory={moveHistory}
          />

          <section className="panel-card" aria-label="Board legend">
            <h2 className="panel-title">Board Legend</h2>
            <div className="legend-grid">
              <div>
                <h3 className="legend-heading legend-heading--ladder">
                  Ladders (Green)
                </h3>
                <ul className="legend-list">
                  {ladders.map(([from, to]) => (
                    <li key={from}>
                      {from} → <span className="text-ladder">{to}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="legend-heading legend-heading--snake">
                  Snakes (Red)
                </h3>
                <ul className="legend-list">
                  {snakes.map(([from, to]) => (
                    <li key={from}>
                      {from} → <span className="text-snake">{to}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </aside>
      </main>
    </div>
  );
}
