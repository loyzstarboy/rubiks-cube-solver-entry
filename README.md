# rubiks-cube-solver-entry

A deep-search Rubik's Cube solver — [Build the best Rubik's Cube solver on make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129).

[![make.fun](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/loyzstarboy/rubiks-cube-solver-entry/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/loyzstarboy/rubiks-cube-solver-entry/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

## What it does

`main.ts` answers all 10 cubes of a set in one run (Node 22, no
dependencies, no network). Each cube is a random 16–18 move scramble,
scored against par (scramble length − 2, so 14–16): a solution earns
`200 + 800 · min(1, par/moves)²` points per cube, 1,000 at or under par.

The house baseline (make.fun's own two-phase 1.0.0) stops at its **first**
solution of at most 22 moves and scores **564,967** on the practice set.
This entry runs the same Kociemba two-phase engine (`twophase.mjs`, MIT,
shipped in the kit) in deep-search mode instead: it keeps searching after
the first solution for shorter ones until a fixed **node budget** of
15,000,000 search nodes per cube is spent — the way Kociemba's own Cube
Explorer does. The budget is counted in nodes, never in wall time, so
both grading executions write byte-identical outputs.

Measured on the practice set (local, 10 cubes):

| search | score (of 1,000,000) | local wall |
| --- | --- | --- |
| baseline, first solution | 564,967 | ~3.1 s |
| 5M nodes / cube | ~637,700 | ~3.2 s |
| **15M nodes / cube (this entry)** | **653,831** | **~11.5 s** |
| 40M nodes / cube | ~666,400 | ~28 s |

40M was rejected: only +13k more, but ~28 s locally leaves too little
headroom under the 60 s wall on a slower grading machine, and a timeout
scores 0 on everything. Every solution is verified by replaying it on
the cube before it is written; a budgeted search that ever came back
empty falls back to the first-solution search, so every instance is
always answered.

## Run

```sh
node main.ts
```

Reads `/input/<id>/cube.txt` (or `$MAKEFUN_INPUT_DIR`), writes
`/output/<id>/solution.txt` (or `$MAKEFUN_OUTPUT_DIR`). Node 22 or
later, no dependencies.

## Files

- `main.ts` — the driver: budgeted deep search + verify + fallback
- `twophase.mjs` — Kociemba two-phase engine (kit, MIT; see NOTICE)
- `cube.mjs` — cubie model + move tables (kit, MIT; see NOTICE)
- `NOTICE` — licences of the kit code above

## License

MIT — see [LICENSE](LICENSE). The kit files keep their own MIT licences
in NOTICE.

---
Built for the [Rubik's Cube Solver bounty on make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?ref=pf7ed7hz).
