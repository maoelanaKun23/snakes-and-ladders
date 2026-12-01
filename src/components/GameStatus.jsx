export default function GameStatus({
  position,
  moveCount,
  lastMove,
  hasWon,
  moveHistory,
}) {
  return (
    <section className="panel-card" aria-label="Game status">
      <div className="status-header">
        <h2 className="panel-title">Game Status</h2>
        <span className="status-badge">Moves: {moveCount}</span>
      </div>

      {hasWon ? (
        <div className="status-banner status-banner--win" role="status">
          <strong>You won!</strong> You reached Square 100. Click{' '}
          <em>Reset Game</em> to start a new game.
        </div>
      ) : lastMove ? (
        <div
          className={`status-banner ${
            lastMove.transition
              ? `status-banner--${lastMove.transition.type}`
              : 'status-banner--info'
          }`}
          role="status"
        >
          <span>
            Moved <strong>+{lastMove.steps}</strong> from{' '}
            <strong>{lastMove.previousPosition}</strong> to{' '}
            <strong>{lastMove.landedPosition}</strong>
            {lastMove.wasClamped ? ' (clamped to 100)' : ''}.
          </span>
          {lastMove.transition && (
            <span>
              {' '}
              {lastMove.transition.type === 'ladder'
                ? `Climbed ladder to Square ${lastMove.finalPosition}!`
                : `Slid down snake to Square ${lastMove.finalPosition}.`}
            </span>
          )}
        </div>
      ) : (
        <div className="status-banner status-banner--info" role="status">
          Pawn starts at <strong>Square {position}</strong>. Make your first move!
        </div>
      )}

      {moveHistory.length > 0 && (
        <div className="history-block">
          <h3 className="history-title">Recent Moves</h3>
          <ul className="history-list">
            {moveHistory.slice(0, 5).map((entry) => (
              <li key={entry.id} className="history-item">
                <span>
                  #{entry.moveNumber}: +{entry.steps} ({entry.previousPosition} →{' '}
                  {entry.landedPosition}
                  {entry.transition
                    ? ` → ${entry.finalPosition}`
                    : ''}
                  )
                </span>
                {entry.transition && (
                  <span
                    className={`history-tag history-tag--${entry.transition.type}`}
                  >
                    {entry.transition.type === 'ladder' ? 'Ladder' : 'Snake'}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
