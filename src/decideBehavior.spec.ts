import { describe, it, expect } from 'vitest'

import { type Behavior, decideBehavior } from './decideBehavior'
import { getCurveValue } from './getCurveValue'

describe('decideBehavior', () => {
  type GameContext = {
    energy: number
    hunger: number
    distanceToFood: number
    dangerLevel: number
  }

  const context: GameContext = {
    energy: 1.0,          // Sleep not needed (score 0)
    hunger: 0.5,          // Food not needed
    distanceToFood: 0.1,  // Food is nearby
    dangerLevel: 1.0,     // MAXIMUM DANGER!
  }

  it('should select the behavior with the highest score in a complex scenario', () => {
    // The closer the food (distanceToFood -> 0), the higher the value (weight -> 1)
    const distanceCurve = getCurveValue([
      { x: 0.0, y: 1.0 },
      { x: 0.2, y: 0.8 },
      { x: 0.5, y: 0.5 },
      { x: 1.0, y: 0.0 },
    ])

    // Danger curve: grows slowly, but accelerates sharply after 0.7
    const dangerCurve = getCurveValue([
      { x: 0.0, y: 0.0 },
      { x: 0.6, y: 0.1 },
      { x: 0.8, y: 0.5 },
      { x: 1.0, y: 1.0 },
    ])

    // Hunger curve (linear)
    const hungerCurve = getCurveValue([
      { x: 0.0, y: 0.0 },
      { x: 1.0, y: 1.0 },
    ])

    // Sleep curve: the lower the energy, the higher the desire to sleep (linear)
    const energyCurve = getCurveValue([
      { x: 0.0, y: 1.0 },
      { x: 0.3, y: 0.9 },
      { x: 1.0, y: 0.0 },
    ])

    const eat: Behavior<GameContext> = {
      name: 'Eat',
      considerations: [
        (ctx) => hungerCurve(ctx.hunger),
        (ctx) => distanceCurve(ctx.distanceToFood),
      ]
    }
    const hide: Behavior<GameContext> = {
      name: 'Hide',
      considerations: [
        (ctx) => dangerCurve(ctx.dangerLevel),
      ]
    }
    const sleep: Behavior<GameContext> = {
      name: 'Sleep',
      considerations: [
        (ctx) => energyCurve(ctx.energy),
      ]
    }

    const behaviors: Behavior<GameContext>[] = [eat, hide, sleep]
    const decision = decideBehavior(context, behaviors)

    expect(decision).toBe('Hide')
  })

  it('should return the first behavior if all scores are 0', () => {
    const eat: Behavior<GameContext> = {
      name: 'Eat',
      considerations: [() => 0]
    }
    const hide: Behavior<GameContext> = {
      name: 'Hide',
      considerations: [() => 0]
    }

    const behaviors: Behavior<GameContext>[] = [eat, hide]
    const decision = decideBehavior(context, behaviors)

    expect(decision).toBe('Eat')
  })

  it('compares products and keeps the first behavior on a tie', () => {
    expect(decideBehavior({}, [
      { name: 'Eat', considerations: [() => 0.9, () => 0.5] },
      { name: 'Sleep', considerations: [() => 0.5] },
      { name: 'Hide', considerations: [() => 1, () => 0.5] },
    ])).toBe('Sleep')
  })

  it('stops evaluating a behavior after zero', () => {
    const unreachable = () => { throw new Error('Should not run') }
    expect(decideBehavior({}, [
      { name: 'Eat', considerations: [() => 0, unreachable] },
      { name: 'Sleep', considerations: [() => 0.1] },
    ])).toBe('Sleep')
  })

  it.each([NaN, Infinity, -Infinity, -1, 1.1])('skips invalid scores (%s) rather than treating them as zero', (score) => {
    const invalid = { name: 'Invalid', considerations: [() => score] }
    expect(decideBehavior({}, [invalid])).toBeUndefined()
    expect(decideBehavior({}, [invalid, { name: 'Valid', considerations: [() => 0] }])).toBe('Valid')
  })

  it('should return undefined if behaviors list is empty', () => {
    const decision = decideBehavior({}, [])
    expect(decision).toBeUndefined()
  })
})
