// A small phone-sized game, not the competition engine. Two diggers clear camps, carry gems and hand them in.
// The bot decides with the real bot's rules and numbers (bots/goldrush/src/config.py). tests/test_web.py checks they match.
export const RULES = { bankGems: 30, bankHealth: 0.6, recallHealth: 0.35, leaveSpawnHealth: 0.9 };
export const W = 9, H = 11, WIN = 200, TICKS_PER_SECOND = 5, LIMIT = 120 * TICKS_PER_SECOND;
export const ALTAR = { x: 4, y: 5 };
export const BASES = [{ x: 4, y: 10 }, { x: 4, y: 0 }];
const HEALTH = 100, HIT = 5, HEAL = 4, RESPAWN = 45, DEAD_FOR = 20;
// The map is the same from both sides, like the real ones. [x, y, gems, health, strength]
const HALF = [[1, 9, 10, 25, 2], [7, 8, 10, 25, 2], [4, 7, 15, 45, 3], [0, 6, 25, 70, 4]];

const far = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
const same = (a, b) => a.x === b.x && a.y === b.y;

export function newGame() {
  const camps = HALF.flatMap(([x, y, gems, max, hurt]) => [{ x, y }, { x: W - 1 - x, y: H - 1 - y }].map((at) => ({ ...at, gems, max, hurt, health: max, back: 0 })));
  const diggers = BASES.map((b) => ({ ...b, base: b, health: HEALTH, max: HEALTH, gems: 0, banked: 0, dead: 0, goal: null, hits: false }));
  return { tick: 0, camps, diggers, winner: null };
}

export const alive = (game) => game.camps.filter((c) => c.health > 0);
export function nearestCamp(game, me) {
  return alive(game).sort((a, b) => far(me, a) - far(me, b) || b.gems - a.gems)[0] || null;
}

// What the bot wants to do. `healFix` is the change that made v6: stay home until healed.
export function botGoal(game, me, healFix) {
  const home = same(me, me.base), health = me.health / me.max;
  if (healFix && home && health < RULES.leaveSpawnHealth) return { kind: 'heal' };
  if (!home && health < RULES.recallHealth) return { kind: 'heal' };
  if (me.gems > 0 && (me.gems >= RULES.bankGems || health < RULES.bankHealth)) return { kind: 'bank' };
  const keep = me.goal && me.goal.kind === 'camp' && me.goal.camp.health > 0 ? me.goal.camp : nearestCamp(game, me);
  return keep ? { kind: 'camp', camp: keep } : me.gems ? { kind: 'bank' } : null;
}

function walk(me, to) { me.x += Math.sign(to.x - me.x); me.y += Math.sign(to.y - me.y); }

function act(me) {
  me.hits = false;
  if (me.dead) { if (--me.dead === 0) Object.assign(me, me.base, { health: me.max }); return; }
  const g = me.goal;
  if (!g) return;
  if (g.kind === 'camp') {
    const c = g.camp;
    if (c.health <= 0) { me.goal = null; return; }
    if (far(me, c) > 1) return walk(me, c);
    me.hits = true; c.health -= HIT; me.health -= c.hurt;
    if (c.health <= 0) { c.health = 0; c.back = RESPAWN; me.gems += c.gems; me.goal = null; }
    if (me.health <= 0) { me.health = 0; me.gems = 0; me.dead = DEAD_FOR; me.goal = null; }
  } else if (g.kind === 'bank') {
    if (far(me, ALTAR) > 1) return walk(me, ALTAR);
    me.banked += me.gems; me.gems = 0; me.goal = null;
  } else if (!same(me, me.base)) walk(me, me.base);
}

export function step(game) {
  if (game.winner !== null) return game;
  game.tick += 1;
  // Take turns going first so neither side gets the edge.
  for (const me of game.tick % 2 ? game.diggers : [...game.diggers].reverse()) act(me);
  for (const me of game.diggers) if (!me.dead && same(me, me.base)) me.health = Math.min(me.max, me.health + HEAL);
  for (const c of game.camps) if (c.health <= 0 && --c.back <= 0) c.health = c.max;
  const [a, b] = game.diggers;
  if (a.banked >= WIN || b.banked >= WIN || game.tick >= LIMIT) game.winner = a.banked === b.banked ? 'draw' : a.banked > b.banked ? 0 : 1;
  return game;
}
