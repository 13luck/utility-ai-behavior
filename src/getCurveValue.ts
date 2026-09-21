import { lerp } from './lerp.js'


type CurveKeyframe = {
  x: number // input parameter 0..1
  y: number // output value 0..1
}

/**
 * Calculates the value on a curve for a given input parameter x.
 *
 * @param keyframes Array of {x, y} points, sorted by x.
 * @param x Input value (e.g., hunger level 0.0 - 1.0).
 * @returns Output value (weight).
 */
export const getCurveValue = (keyframes: CurveKeyframe[]) => {
  if (keyframes.length < 2) {
    throw new Error('At least 2 keyframes are required to define a curve')
  }

  const sorted = [...keyframes].sort((a, b) => a.x - b.x)

  for (let i = 0; i < sorted.length; i++) {
    const { x, y } = sorted[i]

    if (x < 0 || x > 1 || y < 0 || y > 1) {
      throw new Error(`Invalid keyframe value: x=${x}, y=${y}. Both must be between 0 and 1`)
    }

    if (
      i > 0 &&
      x === sorted[i - 1].x &&
      y !== sorted[i - 1].y
    ) {
      throw new Error(`Ambiguous keyframe: multiple y values for x=${x}`)
    }
  }

  return function(x: number): number {
    // If x is less than the first point, return the first y
    if (x <= sorted[0].x) return sorted[0].y

    // If x is greater than the last point, return the last y
    const lastIndex = sorted.length - 1
    if (x >= sorted[lastIndex].x) return sorted[lastIndex].y

    // Find two adjacent keyframes
    for (let i = 0; i < lastIndex; i++) {
      const current = sorted[i]
      const next = sorted[i + 1]

      if (x >= current.x && x <= next.x) {
        // Calc progress between current and next point
        const dx = next.x - current.x
        if (dx === 0) return current.y

        const t = (x - current.x) / dx
        return lerp(current.y, next.y, t)
      }
    }

    return 0
  }
}
