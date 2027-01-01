// Draws the game and turns taps into orders. All the rules are in game.js.
import { newGame, step, botGoal, nearestCamp, alive, W, H, WIN, LIMIT, ALTAR, BASES, TICKS_PER_SECOND } from './game.js';
const $ = (s) => document.querySelector(s), canvas = $('#map'), ctx = canvas.getContext('2d'), T = 16;
const size = () => { const k = Math.max(3, Math.round((canvas.clientWidth * (window.devicePixelRatio || 1)) / (W * T))); canvas.width = W * T * k; canvas.height = H * T * k; ctx.setTransform(k, 0, 0, k, 0, 0); };
let game = newGame(), hard = false, playing = false, last = 0, from = [], marker = null;
const places = () => game.diggers.map(({ x, y }) => ({ x, y }));
const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
const label = (t, x, y, c, s = 6) => { ctx.font = `700 ${s}px Chivo, sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 1.6; ctx.strokeStyle = '#1a0f12'; ctx.strokeText(t, x, y); ctx.fillStyle = c; ctx.fillText(t, x, y); };

function digger(d, i, at) {
  const x = at.x * T, y = at.y * T - (d.hits && game.tick % 2 ? 1 : 0), shirt = i ? '#d8452c' : '#2f7fe0', hat = i ? '#8f2415' : '#174f96';
  ctx.globalAlpha = d.dead ? 0.25 : 1;
  box(x + 4, y + 13, 3, 2, '#1a0f12'); box(x + 9, y + 13, 3, 2, '#1a0f12');
  box(x + 4, y + 8, 8, 5, shirt); box(x + 5, y + 4, 6, 4, '#f3c49a'); box(x + 4, y + 2, 8, 3, hat); box(x + 7, y + 1, 2, 2, '#ffe27a'); box(x + 6, y + 6, 1, 1, '#1a0f12'); box(x + 9, y + 6, 1, 1, '#1a0f12');
  if (d.hits) { box(x + 12, y + 3, 1, 7, '#8a5630'); box(x + 11, y + 2, 4, 2, '#cfd6dc'); }
  box(x + 2, y - 2, 12, 2, '#1a0f12'); box(x + 2, y - 2, (12 * d.health) / d.max, 2, d.health < 35 ? '#ff5a3c' : '#67d14f');
  ctx.globalAlpha = 1;
  if (d.gems) label(String(d.gems), x + 8, y - 4, '#ffd94a');
}
function draw(t) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { box(x * T, y * T, T, T, (x + y) % 2 ? '#7a4a2e' : '#744530'); if ((x * 7 + y * 5) % 6 === 0) box(x * T + 4, y * T + 9, 2, 2, '#65392a'); }
  BASES.forEach((b, i) => { box(b.x * T - 2, b.y * T, 20, 16, i ? '#a8321f' : '#1f5fb0'); box(b.x * T, b.y * T + 2, 16, 12, i ? '#7c2315' : '#17498a'); });
  const ax = ALTAR.x * T, ay = ALTAR.y * T; box(ax - 2, ay + 8, 20, 8, '#9aa3ac'); box(ax + 1, ay + 3, 14, 6, '#c9d0d6'); box(ax + 5, ay - 1, 6, 5, '#ffc928'); box(ax + 6, ay, 2, 2, '#fff0a0');
  for (const c of game.camps) {
    const x = c.x * T, y = c.y * T;
    if (c.health <= 0) { box(x + 4, y + 10, 8, 3, '#3a2120'); continue; }
    const big = c.gems > 20 ? 2 : c.gems > 10 ? 1 : 0;
    box(x + 3 - big, y + 8 - big, 10 + big * 2, 6 + big, '#d98b0c'); box(x + 4 - big, y + 6 - big, 7 + big, 6, '#ffc928'); box(x + 5, y + 7 - big, 2, 2, '#fff0a0');
    if (c.health < c.max) { box(x + 2, y + 15, 12, 2, '#1a0f12'); box(x + 2, y + 15, (12 * c.health) / c.max, 2, '#ffd94a'); }
    label(String(c.gems), x + 8, y + 14, '#fff6e6');
  }
  if (marker) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.strokeRect(marker.x * T + 0.5, marker.y * T + 0.5, T - 1, T - 1); }
  game.diggers.forEach((d, i) => digger(d, i, d.dead ? d.base : { x: from[i].x + (d.x - from[i].x) * t, y: from[i].y + (d.y - from[i].y) * t }));
}
function panel(title, text) { $('#ptitle').textContent = title; $('#ptext').textContent = text; $('#panel').hidden = false; }
function hud() {
  const [me, bot] = game.diggers;
  $('#you').textContent = me.banked; $('#bot').textContent = bot.banked; $('#youbar').style.width = `${Math.min(100, (me.banked / WIN) * 100)}%`; $('#botbar').style.width = `${Math.min(100, (bot.banked / WIN) * 100)}%`;
  for (const b of document.querySelectorAll('[data-do]')) b.setAttribute('aria-pressed', !!me.goal && me.goal.kind === b.dataset.do);
  const left = Math.ceil((LIMIT - game.tick) / TICKS_PER_SECOND);
  const say = me.dead ? 'You ran out of health and dropped your gold.' : me.goal ? (me.goal.kind === 'camp' ? (me.hits ? 'Digging. It costs you health.' : 'Walking to the gold.') : me.goal.kind === 'bank' ? `Taking ${me.gems} gold to the altar.` : me.health < me.max ? 'Healing at home.' : "You're healed. Go and dig.")
    : me.health < 35 ? "You're hurt. Hand in, then go heal." : me.gems >= 30 ? `You're carrying ${me.gems}. Hand it in?` : 'Tap a gold pile.';
  if ($('#say').textContent !== say) $('#say').textContent = say; if (left <= 10 && playing) $('#say').textContent = `${left} seconds left.`;
}
function order(goal) { const me = game.diggers[0]; if (!playing || me.dead || !goal) return; if (goal.kind === 'bank' && !me.gems) { $('#say').textContent = 'You have no gold to hand in yet.'; return; } me.goal = goal; marker = goal.kind === 'camp' ? goal.camp : goal.kind === 'bank' ? ALTAR : me.base; hud(); }
function start(level) { window.track?.('game_start', { level }); game = newGame(); hard = level === 'hard'; playing = true; from = places(); marker = null; last = performance.now(); $('#panel').hidden = true; hud(); $('.game').scrollIntoView({ block: 'center' }); requestAnimationFrame(frame); }
function end() {
  playing = false; $('#say').textContent = 'Play again?'; const [me, bot] = game.diggers, score = `${me.banked} to ${bot.banked}`;
  window.track?.(game.winner === 0 ? 'game_won' : game.winner === 'draw' ? 'game_drawn' : 'game_lost', { level: hard ? 'hard' : 'easy', value: me.banked });
  if (game.winner === 0) panel('You won!', hard ? `${score} against the fixed bot. Nicely dug.` : `${score}. Now try the hard bot. It stays home until it's healed.`);
  else panel(game.winner === 'draw' ? 'A draw' : 'The bot won', `${score}. Tip: hand in before you go home to heal, and grab the 25s when you're healthy.`);
}
function frame(now) {
  if (!playing) return;
  const gap = 1000 / TICKS_PER_SECOND;
  if (now - last > 1000) last = now - gap; // the phone was locked or the tab was hidden
  while (now - last >= gap && playing) {
    from = places(); last += gap; const bot = game.diggers[1]; if (!bot.dead) bot.goal = botGoal(game, bot, hard);
    step(game); if (!game.diggers[0].goal) marker = null; hud(); if (game.winner !== null) end();
  }
  draw(Math.min(1, (now - last) / gap)); requestAnimationFrame(frame);
}
canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect(), at = { x: ((e.clientX - r.left) / r.width) * W - 0.5, y: ((e.clientY - r.top) / r.height) * H - 0.5 }, off = (p) => Math.hypot(p.x - at.x, p.y - at.y);
  const spots = [...alive(game).map((camp) => ({ at: camp, goal: { kind: 'camp', camp } })), { at: ALTAR, goal: { kind: 'bank' } }, { at: BASES[0], goal: { kind: 'heal' } }].sort((a, b) => off(a.at) - off(b.at));
  if (off(spots[0].at) < 1.6) order(spots[0].goal);
});
document.querySelectorAll('[data-do]').forEach((b) => b.addEventListener('click', () => { const k = b.dataset.do, c = nearestCamp(game, game.diggers[0]); order(k === 'camp' ? c && { kind: 'camp', camp: c } : { kind: k }); }));
document.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => start(b.dataset.level)));
const redraw = () => { size(); draw(1); };
addEventListener('resize', redraw); from = places(); redraw(); document.fonts?.ready.then(redraw);
