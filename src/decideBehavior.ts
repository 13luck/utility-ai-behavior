export type Behavior<T extends object> = {
  name: string
  considerations: Array<(context: T) => number>
}

/**
 * Determines the most suitable behavior based on the context and a list of available options.
 *
 * Each behavior is evaluated by multiplying the results of its "considerations".
 * A zero ends evaluation of that behavior. A score outside [0, 1] or NaN
 * disqualifies it. Ties favor the first behavior.
 *
 * @param context - An object with the current game or environment state.
 * @param behaviors - An array of behavior objects, containing a name and evaluation functions.
 * @returns The highest-scoring behavior's name, or undefined if none qualify.
 */
export const decideBehavior = <T extends object>(
  context: T,
  behaviors: Behavior<T>[]
) => {
  let highestScore = -Infinity
  let bestBehavior = undefined

  candidates: for (const behavior of behaviors) {
    let behaviorScore = 1

    for (const scoreFn of behavior.considerations) {
      const score = scoreFn(context)
      if (!Number.isFinite(score) || score < 0 || score > 1) continue candidates
      behaviorScore *= score
      if (behaviorScore === 0) break
    }

    if (behaviorScore > highestScore) {
      highestScore = behaviorScore
      bestBehavior = behavior.name
    }
  }

  return bestBehavior
}
