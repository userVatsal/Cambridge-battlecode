// Every number here comes from README.md and CHANGELOG.md.
export const TOTAL = 18;
export const versions = [
  { v: 'v1', lang: 'Python', wins: 14, title: 'First working bot', text: 'Abilities, a draft in priority order, item builds and safe banking.' },
  { v: 'v2', lang: 'Python', wins: 17, title: 'Stopped going home to shop', text: 'Cutting the trips back to the shop gained a lot of time.' },
  { v: 'v3', lang: 'Python', wins: 17, title: 'Fixed two kinds of crash', text: 'Both showed up in live ladder games. No errors since.' },
  { v: 'v4', lang: 'Python', wins: 17, title: 'No more stuck champions', text: '6 losses came from champions pacing beside a camp that was about to respawn.' },
  { v: 'v5', lang: 'C++', wins: 17, h2h: [9, 'v4'], title: 'Rewritten in C++', text: 'The first version used up to 91% of the allowed compute. Two fixes brought the worst case to 67%.' },
  { v: 'v6', lang: 'C++', wins: 18, h2h: [14, 'v5'], title: 'Stay home until healed', text: 'Hurt champions walked off before healing, then went back again, forever. Fixing it gave the first perfect score.' },
  { v: 'v7', lang: 'C++', wins: 18, h2h: [10, 'v6'], title: "Copied a top team's first pick", text: 'Only a small gain.' },
  { v: 'v8', lang: 'C++', wins: 18, h2h: [11, 'v7'], title: "Drafted like the winners", text: 'The draft came from 50 games against 10 top teams.' },
  { v: 'v9', lang: 'C++', wins: 18, h2h: [12, 'v8'], title: 'Shopping trips came back', text: 'Across 3,160 top-team games, winners spent far more gold. The trips dropped in v2 only looked bad because of the healing bug fixed in v6.' },
];
export const rejected = [
  ["Copy the winners' item build", 7, 'v8'],
  ["Copy the winners' stat priorities only", 9, 'v8'],
  ['Bank gems earlier', 9, 'v7'],
];
