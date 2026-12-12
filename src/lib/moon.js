/**
 * Moon phases for Moonpage's progress moon: the moon waxes as a story is
 * read (and as a new story is written), and is full at The End.
 */

/** Phase for reader progress: page `index` (0-based) of `total`; the end page (index === total) is a full moon. */
export function readingPhase(index, total) {
  if (!total || total < 1) return 1;
  const i = Math.max(0, Math.min(total, index));
  return (i + 1) / (total + 1);
}

/**
 * SVG path for the lit part of a waxing moon.
 * @param {number} phase 0 (new) to 1 (full)
 * @param {number} r radius
 * @param {number} cx centre x
 * @param {number} cy centre y
 */
export function moonPhasePath(phase, r, cx, cy) {
  const p = Math.max(0, Math.min(1, Number(phase) || 0));
  const top = `${cx} ${cy - r}`;
  const bottom = `${cx} ${cy + r}`;
  if (p >= 0.995) return `M${top} A${r} ${r} 0 1 1 ${bottom} A${r} ${r} 0 1 1 ${top} Z`;
  // Right half is lit; the terminator is an ellipse that eats into it (crescent) or adds to it (gibbous).
  const rx = Math.abs(1 - 2 * p) * r;
  const sweep = p < 0.5 ? 0 : 1;
  return `M${top} A${r} ${r} 0 0 1 ${bottom} A${rx.toFixed(2)} ${r} 0 0 ${sweep} ${top} Z`;
}
