# Goldrush

**A bot that plays a strategy game on its own, improved over nine tested versions.**

[![Goldrush on a computer and a phone, showing a small gold-digging game against the bot](docs/images/showcase.png)](https://goldrush-bot.vercel.app)

**[Play against the bot](https://goldrush-bot.vercel.app)**, on a phone or a computer. A game takes about a minute.

Built by team **Hidden Gold Clusters** for [Cambridge Battlecode](https://2026a.battlecode.co.uk), autumn 2026. Two bots pick characters, clear camps, and race to hand in 1,000 gems. The bot has to make every decision by itself, within a strict computing limit.

## Play it

The web page has a small mining game. Dig gold, carry it to the altar, and get to 200 before the bot does. The easy bot has a real bug from v5: when hurt, it walks home and leaves before it has healed. The hard bot has the fix from v6.

It's a small version made for phones, not the competition's engine. Its bot uses the real bot's numbers for when to hand in gold and when to go home, and a test checks that they match.

## From 14 wins to 18

![Nine layers of the mine, one for each version](docs/images/mine.png)

Each version played 18 games against the official starter bot: nine maps, both sides.

| Version | Language | Wins | What changed |
| --- | --- | --- | --- |
| v1 | Python | 14 | First working bot |
| v2 | Python | 17 | Stopped going home to shop |
| v3 | Python | 17 | Fixed two kinds of crash |
| v4 | Python | 17 | Characters no longer get stuck |
| v5 | C++ | 17 | Rewritten in C++ |
| v6 | C++ | **18** | Stay home until healed |
| v7 | C++ | **18** | Copied a top team's first pick |
| v8 | C++ | **18** | Picked characters like the winners |
| v9 | C++ | **18** | Shopping trips came back, after studying 3,160 games |

## What I learned

**Rewriting it in C++ didn't make it win more.** v5 and v4 drew 9 games each. The gains came from watching lost games and finding the bug behind them.

New ideas had to win at least 10 of 18 games against the previous version. These didn't:

![Three rejected ideas and how many games each won](docs/images/dry-holes.png)

18 games is a small sample, so 10 or 11 wins is a hint, not proof.

## Run it

Play the small game and read the story:

```bash
git clone https://github.com/userVatsal/Cambridge-battlecode && cd Cambridge-battlecode
python3 -m http.server -d web 8000     # then open http://localhost:8000
```

Play matches:

```bash
make setup      # game engine, maps and starter bots
make match      # one game against the starter bot
make eval       # every map, both sides
make bundle     # package it for upload
```

## Where things are

| Path | What's there |
| --- | --- |
| `bots/goldrush-cpp/src/` | The C++ bot that gets submitted |
| `bots/goldrush/src/` | The same bot in Python |
| `tools/` | Match runner and analysis of other teams' games |
| `web/` | The phone game and the nine layers |
| [`CHANGELOG.md`](CHANGELOG.md) | Every experiment, including the failures |
| [`docs/GUIDE.md`](docs/GUIDE.md) | Full setup, editor and workflow guide |
| [`docs/MATCH_LOG.md`](docs/MATCH_LOG.md) | What each batch of matches taught us |

---

Built by **Vatsal Pareshkumar**, BSc Artificial Intelligence, De Montfort University · [GitHub](https://github.com/userVatsal) · [LinkedIn](https://linkedin.com/in/uservatsal)
