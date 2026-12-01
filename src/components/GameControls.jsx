export default function GameControls({
  inputValue,
  validationError,
  hasWon,
  onInputChange,
  onMoveSubmit,
  onReset,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onMoveSubmit();
  };

  return (
    <section className="panel-card" aria-label="Move controls">
      <h2 className="panel-title">Move Controls</h2>

      <form onSubmit={handleSubmit} noValidate className="controls-form">
        <label htmlFor="move-input" className="controls-label">
          Steps to move (1–6)
        </label>

        <div className="controls-input-row">
          <input
            id="move-input"
            name="steps"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="Enter 1–6"
            value={inputValue}
            onChange={(event) => onInputChange(event.target.value)}
            disabled={hasWon}
            aria-invalid={Boolean(validationError)}
            aria-describedby={validationError ? 'move-error' : 'move-hint'}
            className={`controls-input ${validationError ? 'controls-input--error' : ''}`}
          />

          <button
            type="submit"
            disabled={hasWon}
            className="btn btn--primary"
          >
            Move
          </button>
        </div>

        {validationError ? (
          <p id="move-error" className="controls-error" role="alert">
            {validationError}
          </p>
        ) : (
          <p id="move-hint" className="controls-hint">
            {hasWon
              ? 'Game won! Reset the game to play again.'
              : 'Enter a whole number between 1 and 6 and click Move.'}
          </p>
        )}
      </form>

      <div className="controls-actions">
        <button
          type="button"
          onClick={onReset}
          className="btn btn--secondary"
        >
          Reset Game
        </button>
      </div>
    </section>
  );
}
