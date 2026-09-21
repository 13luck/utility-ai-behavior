import { test, expect } from 'vitest'
import { normalize } from './normalize'

test('normalize', () => {
  expect(normalize(1, 0, 100)).toBe(0.01)
  expect(normalize(1, 0, 10)).toBe(0.1)
  expect(normalize(5, 0, 10)).toBe(0.5)
  expect(normalize(5, 5, 5)).toBe(0)
  expect(normalize(7, 5, 5)).toBe(0)
})
