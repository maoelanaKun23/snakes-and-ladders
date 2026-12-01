export default function PlayerPawn({ position }) {
  return (
    <div
      className="player-pawn"
      role="img"
      aria-label={`Player pawn at square ${position}`}
      title={`Player pawn (Square ${position})`}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
        className="player-pawn-icon"
      >
        <circle cx="12" cy="7.5" r="3.5" fill="currentColor" />
        <path
          d="M7 19.5c0-3.2 2.2-5.8 5-5.8s5 2.6 5 5.8H7Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}
