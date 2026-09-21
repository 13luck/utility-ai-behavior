import { test, expect } from 'vitest'
import { lerp } from './lerp'


test('lerp', () => {
  expect(lerp(0, 10, 0.5)).toBe(5)
  expect(lerp(0, 10, 0.25)).toBe(2.5)
  expect(lerp(0, 10, 0.75)).toBe(7.5)
  expect(lerp(0, 10, 1.0)).toBe(10)
})
