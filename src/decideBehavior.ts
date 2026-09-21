export type Behavior<T extends object> = {
  name: string
  considerations: Array<(context: T) => number>
}

/**
 * Determines the most suitable behavior based on the context and a list of available options.
 *
 * Each behavior is evaluated by multiplying the results of its "considerations".
 * If any consideration returns 0, the overall behavior score becomes 0.
 *
 * @param context - An object with the current game or environment state.
 * @param behaviors - An array of behavior objects, containing a name and evaluation functions.
 * @returns The name of the best behavior with the highest score, or undefined if the list is empty.
 */
export const decideBehavior = <T extends object>(
  context: T,
  behaviors: Behavior<T>[]
) => {
  let highestScore = -Infinity
  let bestBehavior = undefined

  for (const behavior of behaviors) {
    let behaviorScore = 1

    for (const scoreFn of behavior.considerations) {
      behaviorScore *= scoreFn(context)
      if (behaviorScore === 0) break
    }

    if (behaviorScore > highestScore) {
      highestScore = behaviorScore
      bestBehavior = behavior.name
    }
  }

  return bestBehavior
}
