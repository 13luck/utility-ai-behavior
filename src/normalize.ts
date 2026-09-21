export const normalize = (value: number, min: number, max: number): number => {
  if (min === max) return 0
  const clamped = Math.max(min, Math.min(max, value))
  return (clamped - min) / (max - min)
}
