import PlayerPawn from './PlayerPawn.jsx';

export default function BoardCell({
  square,
  transition,
  isCurrentPosition,
  isAlternateTile,
}) {
  const isStart = square === 1;
  const isFinish = square === 100;

  const cellClasses = [
    'board-cell',
    isAlternateTile ? 'board-cell--alt' : '',
    isStart ? 'board-cell--start' : '',
    isFinish ? 'board-cell--finish' : '',
    transition ? `board-cell--${transition.type}` : '',
    isCurrentPosition ? 'board-cell--current' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const ariaParts = [`Square ${square}`];
  if (transition) {
    ariaParts.push(
      transition.type === 'ladder'
        ? `Ladder to ${transition.to}`
        : `Snake to ${transition.to}`,
    );
  }
  if (isCurrentPosition) {
    ariaParts.push('Current player position');
  }

  return (
    <div
      className={cellClasses}
      data-square={square}
      aria-label={ariaParts.join(', ')}
    >
      <div className="board-cell-header">
        <span className="board-cell-number">{square}</span>
        {isStart && <span className="board-cell-tag">START</span>}
        {isFinish && <span className="board-cell-tag board-cell-tag--win">GOAL</span>}
      </div>

      {transition && (
        <span
          className={`board-cell-destination board-cell-destination--${transition.type}`}
          title={
            transition.type === 'ladder'
              ? `Ladder: climbs to ${transition.to}`
              : `Snake: slides to ${transition.to}`
          }
        >
          {transition.type === 'ladder' ? '↑ ' : '↓ '}
          {transition.to}
        </span>
      )}

      {isCurrentPosition && (
        <div className="board-cell-pawn-slot">
          <PlayerPawn position={square} />
        </div>
      )}
    </div>
  );
}
