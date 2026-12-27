import { lerp } from './lerp.js'

type CurveKeyframe = {
  x: number
  y: number
}

/**
 * Creates a piecewise linear curve from a snapshot of the supplied points.
 * Coordinates must be in [0, 1]. Inputs beyond the endpoints use the nearest y.
 */
export const getCurveValue = (keyframes: CurveKeyframe[]) => {
  if (keyframes.length < 2) {
    throw new Error('At least 2 keyframes are required to define a curve')
  }

  const sorted = keyframes.map(({ x, y }) => {
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
      throw new Error(`Invalid keyframe value: x=${x}, y=${y}. Both must be between 0 and 1`)
    }
    return { x, y }
  }).sort((a, b) => a.x - b.x)

  const last = sorted.length - 1
  for (let i = 1; i <= last; i++) {
    const { x, y } = sorted[i]
    if (x === sorted[i - 1].x && y !== sorted[i - 1].y) {
      throw new Error(`Ambiguous keyframe: multiple y values for x=${x}`)
    }
  }

  return (x: number): number => {
    if (Number.isNaN(x)) return NaN
    if (x <= sorted[0].x) return sorted[0].y
    if (x >= sorted[last].x) return sorted[last].y

    // Keep sorted[left].x <= x < sorted[right].x, even with repeated points.
    let left = 0
    let right = last
    while (right - left > 1) {
      const mid = Math.floor((left + right) / 2)
      if (sorted[mid].x <= x) left = mid
      else right = mid
    }

    const a = sorted[left]
    const b = sorted[right]
    return lerp(a.y, b.y, (x - a.x) / (b.x - a.x))
  }
}
