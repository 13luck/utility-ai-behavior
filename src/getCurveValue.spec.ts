import { describe, it, expect } from 'vitest'
import { getCurveValue } from './getCurveValue'

describe('getCurveValue', () => {
  it('should throw an error if there are fewer than 2 keyframes', () => {
    expect(() => getCurveValue([{ x: 0, y: 0 }])(0.5)).toThrow()
    expect(() => getCurveValue([])(0.5)).toThrow()
  })

  it('should throw an error if any keyframe value is outside the [0, 1] range', () => {
    for (const value of [-1, 2, NaN, Infinity, -Infinity]) {
      const origin = { x: 0, y: 0 }
      expect(() => getCurveValue([origin, { x: value, y: 1 }])).toThrow('Invalid keyframe')
      expect(() => getCurveValue([origin, { x: 1, y: value }])).toThrow('Invalid keyframe')
    }
  })

  it('should throw an error if keyframes have duplicate x values with different y values', () => {
     const keyframes = [
       { x: 0.5, y: 0.2 },
       { x: 0.5, y: 0.8 },
       { x: 1.0, y: 1.0 },
     ]

     expect(() => getCurveValue(keyframes)(1)).toThrow('Ambiguous keyframe')
   })

  it('should correctly interpolate values between keyframes', () => {
    const curve = getCurveValue([
      { x: 0, y: 0 },
      { x: 1, y: 1 },
    ])

    expect(curve(0.5)).toBe(0.5)
  })

  it('should handle unsorted keyframes correctly by sorting them internally', () => {
    const unsortedKeyframes = [
      { x: 1.0, y: 1.0 },
      { x: 0.0, y: 0.0 },
      { x: 0.5, y: 0.5 },
    ]
    const curve = getCurveValue(unsortedKeyframes)

    expect(curve(0.0)).toBe(0.0)
    expect(curve(0.5)).toBe(0.5)
    expect(curve(1.0)).toBe(1.0)
    expect(curve(0.25)).toBe(0.25)
  })

  it('captures the points without modifying or retaining the input objects', () => {
    const points = [{ x: 1, y: 1 }, { x: 0, y: 0 }]
    const curve = getCurveValue(points)
    expect(points[0].x).toBe(1)
    points[0].y = 5
    expect(curve(0.5)).toBe(0.5)
  })

  it('handles repeated points and descending segments', () => {
    const curve = getCurveValue([
      { x: 0, y: 0 }, { x: 0.5, y: 1 }, { x: 0.5, y: 1 }, { x: 1, y: 0 },
    ])
    expect(curve(0.25)).toBe(0.5)
    expect(curve(0.5)).toBe(1)
    expect(curve(0.75)).toBe(0.5)
    expect(curve(NaN)).toBeNaN()
  })

  it('should clamp values outside the keyframe range', () => {
    const curve = getCurveValue([
      { x: 0.2, y: 0.2 },
      { x: 0.8, y: 0.8 },
    ])

    expect(curve(0.0)).toBe(0.2)
    expect(curve(1.0)).toBe(0.8)
  })
})
