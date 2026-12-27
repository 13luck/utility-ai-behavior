# 🧠 Utility AI

Let your game characters make smart decisions based on their needs and environment. 
The system scores each **Behavior** by multiplying the results of its **Considerations**.


## Why Utility AI?

- **Scalability** — adding a new behavior doesn't require changing existing ones.
- **Emergent behavior** — NPCs can react dynamically to complex situations without hardcoded if-else chains.
- **Weighting** — easily balance priorities by adjusting curve values.


## Features

- ⚖️ Multiplicative scoring
- 🧩 Declarative logic
- 📈 Curve mapping
- ✅ Type-safe


## Installation

```zsh
npm i utility-ai-behavior
```


## 🚀 Quick example

```ts
import { type Behavior, decideBehavior } from 'utility-ai-behavior'

type GameContext = {
  hunger: number // from 0.0 to 1.0
  energy: number // from 0.0 to 1.0
}

const eat: Behavior<GameContext> = {
  name: 'Eat',
  considerations: [(ctx) => ctx.hunger] // higher hunger = higher priority
}

const sleep: Behavior<GameContext> = {
  name: 'Sleep',
  considerations: [(ctx) => 1 - ctx.energy] // lower energy = higher priority
}

const behaviors: Behavior<GameContext>[] = [eat, sleep]

const npc1: GameContext = { hunger: 0.8, energy: 0.9 } // Hungry but alert
const npc2: GameContext = { hunger: 0.3, energy: 0.1 } // Tired but not hungry

const decision1 = decideBehavior(npc1, behaviors)
const decision2 = decideBehavior(npc2, behaviors)

console.log(`Hungry: NPC chooses to: ${decision1}`) // Eat
console.log(`Tired: NPC chooses to: ${decision2}`) // Sleep
```


## API Overview

### `decideBehavior(context, behaviors)`

Returns the name of the highest-scoring behavior. Ties go to the first behavior, even when all scores are zero. An empty list returns `undefined`.

- Scores are multiplied. For example, `0.8 × 0.5 = 0.4`. An empty list of considerations scores `1`.
- A `0` stops evaluation of that behavior. Put cheap checks first, and keep considerations free of side effects.
- If a consideration returns `NaN` or a value outside `[0, 1]`, the behavior is skipped. If none qualify, the result is `undefined`.


### `Behavior<Context>`

A type definition for a behavior. Each behavior consists of a unique `name` and a list of `considerations` functions that take the context and return a numerical score (between `0.0` and `1.0`).

```ts
import { type Behavior, normalize } from 'utility-ai-behavior'

type FoodContext = { hunger: number; foodDistance: number; isSafe: boolean }

const eat: Behavior<FoodContext> = {
  name: 'Eat',
  considerations: [
    (ctx) => ctx.isSafe ? 1 : 0,
    (ctx) => ctx.hunger,
    (ctx) => normalize(ctx.foodDistance, 100, 0), // closer is better
  ]
}
```


### `getCurveValue(keyframes)`

Creates a reusable scoring function. Supply at least two points with finite coordinates in `[0, 1]`. Points are copied and sorted once. Repeated `x` values must have the same `y`. Inputs between points are linearly interpolated; inputs outside the curve use the nearest endpoint. `NaN` propagates.

The primary requirement of a consideration function is that it returns a value between 0 and 1. While you can implement this in various ways, using a simple value mapping is much more convenient as it is also easier to visualize. This provides a straightforward way to design and tune behavior curves, allowing for non-linear responses to environmental variables.

```ts
import { getCurveValue } from 'utility-ai-behavior'

const hungerCurve = getCurveValue([
  { x: 0.0, y: 0.0 },
  { x: 0.2, y: 0.1 },
  { x: 0.4, y: 0.1 },
  { x: 0.6, y: 0.4 },
  { x: 0.8, y: 0.8 },
  { x: 1.0, y: 1.0 },
])

// usage
// hungerCurve(0) => 0
// hungerCurve(0.3) => 0.1
// hungerCurve(0.5) => 0.25
// hungerCurve(1) => 1

const eat: Behavior<GameContext> = {
  name: 'Eat',
  considerations: [(ctx) => hungerCurve(ctx.hunger)]
}
```

```mermaid
xychart-beta
  title "Behavior weight visualization"
  x-axis "Context value" [0, 0.2, 0.4, 0.6, 0.8, 1]
  y-axis "Priority score" 0 --> 1
  line "hunger" [0, 0.1, 0.1, 0.4, 0.8, 1]
  line "energy" [1, 0.9, 0.8, 0.3, 0.1, 0]
```

**Hunger** — the curve is nearly flat until 0.4. This means that if the character is 80% or 60% full, they will engage in other activities (e.g., work or exploration). However, once hunger crosses the 0.4 mark (becoming noticeably significant), the "eat" priority spikes almost vertically.

**Energy** — the character can work energetically as long as energy is above 0.7. Once it drops below 0.4, "drowsiness" begins to sharply suppress other actions.


### `normalize(value, min, max)`

Maps the first bound to `0` and the second to `1`, clamping the result to `[0, 1]`. Equal bounds return `0`. Reverse the bounds when smaller values should score higher: `normalize(25, 100, 0)` returns `0.75`.


## License

[MIT](https://opensource.org/licenses/MIT) © 2026-present, [@13luck](https://13luck.ru)
