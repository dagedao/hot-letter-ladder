# hot-letter-ladder

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dagedao/hot-letter-ladder/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dagedao/hot-letter-ladder/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Hot Letter Ladder** — a small, complete word game with one hot rule: every word you spell must contain the round's hot letter, and be longer than the word before it. Each round deals a fresh rack of 12 letter tiles; a word that breaks a rule costs a life, and you have three. Clear all five rounds to win — but beware: a long word early leaves nowhere to climb.

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome — no install, no network. For example:

```sh
python3 -m http.server --directory game 8080   # then open http://localhost:8080
```

Or open the folder with any static file server. Type letters (or click tiles), `Enter` plays your word, `Backspace` takes a letter back. `?seed=N` fixes the deals; `?shot=start|play|end&seed=N` stages a screenshot scene.

---

<sub>Entered on [make.fun](https://make.fun/?ref=hbm07qwe&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
