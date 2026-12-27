import { test, expect } from 'vitest'
import { normalize } from './normalize'

test('normalize', () => {
  expect(normalize(1, 0, 100)).toBe(0.01)
  expect(normalize(1, 0, 10)).toBe(0.1)
  expect(normalize(5, 0, 10)).toBe(0.5)
  expect(normalize(5, 5, 5)).toBe(0)
  expect(normalize(7, 5, 5)).toBe(0)
})

test('clamps both ends of a range with a nonzero offset', () => {
  expect(normalize(-20, -10, 10)).toBe(0)
  expect(normalize(0, -10, 10)).toBe(0.5)
  expect(normalize(20, -10, 10)).toBe(1)
})

test('reversed bounds invert the score', () => {
  expect(normalize(110, 100, 0)).toBe(0)
  expect(normalize(25, 100, 0)).toBe(0.75)
  expect(normalize(-10, 100, 0)).toBe(1)
})
