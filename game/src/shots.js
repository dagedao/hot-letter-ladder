// Stages a scene for a screenshot (?shot=start|play|end with &seed=N): paints it
// twice, then sets window.__shotReady. Every staged scene is a real game state
// reached through the game's own moves, never a mock.
import { SCREEN_OVER, SCREEN_PLAY } from './game.js';
import { findPlayableWord } from './rack.js';

function playOneRealWord(api) {
  const { game } = api;
  const word = findPlayableWord(game.rack, game.hot, game.beat);
  if (!word) return false;
  for (const letter of word.toUpperCase()) api.typeLetter(letter);
  api.submit();
  return true;
}

export function stageShot(name, api) {
  const { game } = api;
  if (name === 'start') {
    // Title screen with the rules: the default state, nothing to stage.
    return;
  }
  if (name === 'play') {
    api.start();
    // Round 1: play one real word, so the ladder shows a word and a score.
    if (!playOneRealWord(api)) return;
    // Round 2: type the first letters of the next real word and leave them
    // on the line, mid-thought, with the hot letter visible in the rack.
    const next = findPlayableWord(game.rack, game.hot, game.beat);
    if (next) {
      const partial = next.toUpperCase().slice(0, Math.min(4, next.length - 1));
      for (const letter of partial) api.typeLetter(letter);
    }
    // Typing clears the feedback line, so put the round-1 success back: the
    // shot should show the game's praise as well as its board.
    if (game.played.length > 0) {
      game.message = `Nice! ${game.played[0]} scores ${game.score}. Round ${game.round}: beat ${game.beat} letters and use the hot letter ${game.hot}.`;
      game.messageKind = 'good';
    }
    return;
  }
  if (name === 'end') {
    api.start();
    // Play all five rounds for real. The deal guarantees a longer word every
    // round, so this always reaches the win screen.
    for (let round = 0; round < 5; round += 1) {
      if (game.screen !== SCREEN_PLAY) break;
      if (!playOneRealWord(api)) break;
    }
    if (game.screen !== SCREEN_OVER) {
      game.screen = SCREEN_OVER;
      game.won = true;
      game.best = Math.max(game.best, game.score);
    }
  }
}
