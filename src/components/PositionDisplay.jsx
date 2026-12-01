import { formatPositionLabel } from '../utils/gameLogic.js';

export default function PositionDisplay({ position }) {
  const convertedLabel = formatPositionLabel(position);
  const isReplaced = convertedLabel !== String(position);

  return (
    <section
      className="position-display"
      aria-label="Current player position"
      aria-live="polite"
    >
      <div className="position-display-item">
        <span className="position-display-caption">Current Position</span>
        <span className="position-display-number" data-testid="numerical-position">
          Square {position}
        </span>
      </div>

      <div className="position-display-divider" aria-hidden="true" />

      <div className="position-display-item position-display-item--label">
        <span className="position-display-caption">Position Display Rule</span>
        <span
          className={`position-display-value ${isReplaced ? 'position-display-value--word' : ''}`}
          data-testid="converted-position"
        >
          {convertedLabel}
        </span>
      </div>
    </section>
  );
}
