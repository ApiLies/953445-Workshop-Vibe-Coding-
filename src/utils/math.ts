// Math utilities
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

// Exponential interpolation for snappier feel than linear lerp
// Higher power = snappier (more responsive) but less smooth
export function expLerp(start: number, end: number, t: number, power: number = 2): number {
  const clampedT = clamp(t, 0, 1);
  const curvedT = Math.pow(clampedT, power);
  return lerp(start, end, curvedT);
}

// Apply smooth curve to input value
// Maps -1 to 1 through a curve for finer control at small inputs
export function applyInputCurve(input: number, curveStrength: number = 1.5): number {
  return Math.sign(input) * Math.pow(Math.abs(input), curveStrength);
}
