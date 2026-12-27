export const normalize = (value: number, min: number, max: number): number => {
  if (min === max) return 0
  const ratio = (value - min) / (max - min)
  return Math.max(0, Math.min(1, ratio))
}
