/**
 * Display bands for a reading (mg/dl). These are general reference ranges used only for
 * colour-coding in the UI and the time-in-range figure — not medical advice.
 */
const BANDS = Object.freeze({ LOW_BELOW: 70, HIGH_ABOVE: 180 });

function bandOf(value) {
  if (value < BANDS.LOW_BELOW) return 'low';
  if (value > BANDS.HIGH_ABOVE) return 'high';
  return 'in_range';
}

module.exports = { BANDS, bandOf };
