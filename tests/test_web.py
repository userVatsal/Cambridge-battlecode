"""The phone game must use the real bot's numbers, and the healing fix must matter in it too."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest

import config

WEB = Path(__file__).resolve().parent.parent / "web"
pytestmark = pytest.mark.skipif(shutil.which("node") is None, reason="needs Node.js")


def run(code: str):
    r = subprocess.run(["node", "--input-type=module", "-e", "import * as g from './game.js';" + code],
                       cwd=WEB, capture_output=True, text=True)
    assert r.returncode == 0, r.stderr
    return json.loads(r.stdout)


MATCH = """
function match(fixes) {
  const s = g.newGame();
  while (s.winner === null) { s.diggers.forEach((d, i) => { if (!d.dead) d.goal = g.botGoal(s, d, fixes[i]); }); g.step(s); }
  return { winner: s.winner, tick: s.tick, banked: s.diggers.map((d) => d.banked) };
}
"""


def test_bot_numbers_match_the_real_bot():
    rules = run("console.log(JSON.stringify(g.RULES))")
    assert rules == {"bankGems": config.BANK_GEMS, "bankHealth": config.BANK_HEALTH,
                     "recallHealth": config.RECALL_HEALTH, "leaveSpawnHealth": config.LEAVE_SPAWN_HEALTH}


def test_healing_fix_wins_from_either_side():
    a, b = run(MATCH + "console.log(JSON.stringify([match([true, false]), match([false, true])]))")
    assert (a["winner"], b["winner"]) == (0, 1)


def test_game_always_ends():
    tick, limit = run("const s = g.newGame(); while (s.winner === null) g.step(s); console.log(JSON.stringify([s.tick, g.LIMIT]))")
    assert tick == limit
