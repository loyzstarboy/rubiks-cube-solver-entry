// Deep-search driver for rubiks-cube-solver-01-run-20261129.
//
// Strategy (measured on the practice set, see REVIEW.md):
// The house baseline (make.fun's own two-phase 1.0.0) stops at its FIRST
// solution of at most 22 moves (cubejs's solve(), first: true) and scores
// 564,967 on the practice set. The same Kociemba two-phase engine
// (twophase.mjs, MIT, shipped in the kit) keeps searching after the first
// solution for shorter ones until a NODE budget is spent, exactly as
// Kociemba's own Cube Explorer does. This driver spends that budget:
// one solve() call per cube with a fixed node budget, keeping the shortest
// solution found. The budget is counted in search NODES, never in wall
// time, so the two grading executions write byte-identical outputs
// (determinism rule). A first-solution fallback guarantees every instance
// is answered even if the budgeted search ever came back empty.
//
// Measured on the practice set (10 cubes, par 14-16):
//   baseline first-solution : 564,967 pts, ~3.1 s local
//   5M nodes/cube          : ~637,700 pts, ~3.2 s local
//   15M nodes/cube (this)  : 653,831 pts, ~11.5 s local (user CPU)
//   40M nodes/cube         : ~666,400 pts, ~28 s local (too close to the
//                             60 s wall on a slower grading machine, so
//                             NOT used: a timeout scores 0 on everything)
// 15M nodes/cube is the chosen point: +89k over the baseline while the
// local user CPU stays near 11 s (local wall ~25 s on this VM is CPU
// throttling by the shared host, not CPU work), leaving room for a
// harder final set and a slower sandbox under the 60 s wall.
//
// The engine files cube.mjs / twophase.mjs are the kit's own MIT code
// (NOTICE carries both licences); this driver, the budget choice and the
// verification below are the entry's own work.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Search nodes spent per cube (deterministic budget, not wall time). */
const NODES_PER_CUBE = 15_000_000;
/** Longest solution the search may return (half-turn metric). */
const MAX_LENGTH = 22;

/** Replay the moves on a clone; true only when the cube ends solved. */
function verifies(cube, moves) {
  const check = cube.clone();
  check.apply(moves);
  return check.isSolved();
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  // Deep search: shortest solution within the node budget.
  let { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_CUBE });
  // Safety net: a budgeted search that found nothing (or a solution that
  // does not verify) falls back to the baseline's first-solution search,
  // which needs at most ~1.2M nodes per practice cube.
  if (moves === null || !verifies(cube, moves)) {
    const first = solve(cube, { maxLength: MAX_LENGTH, first: true });
    moves = first.moves ?? [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
