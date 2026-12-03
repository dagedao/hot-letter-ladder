// Hot Letter Ladder: one mode, five rounds. Every word you play must contain
// the round's hot letter and be longer than the word before it. A word that
// breaks a rule costs a life; three lost lives end the game.
import { LIVES, MIN_WORD_LEN, POINTS_PER_LETTER, ROUNDS, ROUND_CLEAR_BONUS } from './config.js';
import { WORD_SET } from './words.js';
import { canForm, dealRack } from './rack.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createGame(random) {
  const game = {
    screen: SCREEN_TITLE,
    round: 1,
    score: 0,
    lives: LIVES,
    best: 0,
    // The length the next word must beat. It never climbs past 10, so the
    // twelfth tile always leaves a longer word on the table.
    beat: MIN_WORD_LEN - 1,
    prevWord: '',
    rack: [],
    hot: 'A',
    current: [], // { letter, tile } — tiles already picked, in order
    played: [], // accepted words, in order
    message: '',
    messageKind: 'info',
    won: false,
  };

  function deal() {
    const dealt = dealRack(random, game.beat);
    game.rack = dealt.rack;
    game.hot = dealt.hot;
  }

  function setMessage(text, kind = 'info') {
    game.message = text;
    game.messageKind = kind;
  }

  function start() {
    game.screen = SCREEN_PLAY;
    game.round = 1;
    game.score = 0;
    game.lives = LIVES;
    game.beat = MIN_WORD_LEN - 1;
    game.prevWord = '';
    game.current = [];
    game.played = [];
    game.won = false;
    deal();
    setMessage(`Round 1: spell a word with the hot letter ${game.hot}. Any length works — the ladder starts here.`);
  }

  function currentWord() {
    return game.current.map((pick) => pick.letter).join('');
  }

  function usedTiles() {
    return new Set(game.current.map((pick) => pick.tile));
  }

  function typeLetter(letter) {
    if (game.screen !== SCREEN_PLAY) return;
    const upper = letter.toUpperCase();
    if (!/^[A-Z]$/.test(upper)) return;
    const used = usedTiles();
    const tile = game.rack.findIndex((rackLetter, i) => rackLetter === upper && !used.has(i));
    if (tile === -1) return; // that letter is not on the rack, or already spent
    game.current.push({ letter: upper, tile });
    setMessage('');
  }

  function backspace() {
    if (game.screen !== SCREEN_PLAY) return;
    game.current.pop();
    setMessage('');
  }

  function clearCurrent() {
    if (game.screen !== SCREEN_PLAY) return;
    game.current = [];
    setMessage('');
  }

  function loseLife(reason) {
    game.lives -= 1;
    game.current = [];
    if (game.lives <= 0) {
      game.screen = SCREEN_OVER;
      game.won = false;
      setMessage('Out of lives — the ladder ends here.', 'bad');
    } else {
      setMessage(`${reason} — a life is lost. ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left.`, 'bad');
    }
  }

  function submit() {
    if (game.screen !== SCREEN_PLAY) return;
    const word = currentWord();
    if (word.length === 0) {
      setMessage('Spell a word from the rack first.', 'bad');
      return;
    }
    if (word.length < MIN_WORD_LEN) {
      loseLife(`“${word}” is too short — words need at least ${MIN_WORD_LEN} letters`);
      return;
    }
    if (!WORD_SET.has(word.toLowerCase())) {
      loseLife(`“${word}” is not in the word book`);
      return;
    }
    if (!canForm(word, game.rack)) {
      loseLife(`“${word}” uses letters that are not on your rack`);
      return;
    }
    if (!word.includes(game.hot)) {
      loseLife(`“${word}” misses the hot letter ${game.hot}`);
      return;
    }
    if (word.length <= game.beat) {
      loseLife(`“${word}” is ${word.length} letters — you must beat ${game.beat}`);
      return;
    }
    const gained = word.length * POINTS_PER_LETTER + ROUND_CLEAR_BONUS;
    game.score += gained;
    game.played.push(word);
    game.prevWord = word;
    game.beat = Math.min(word.length, 10);
    game.current = [];
    if (game.round >= ROUNDS) {
      game.screen = SCREEN_OVER;
      game.won = true;
      game.best = Math.max(game.best, game.score);
      setMessage(`Ladder complete! ${word} cleared the last round.`, 'good');
      return;
    }
    game.round += 1;
    deal();
    setMessage(`Nice! ${word} scores ${gained}. Round ${game.round}: beat ${game.beat} letters and use the hot letter ${game.hot}.`, 'good');
  }

  return { game, start, typeLetter, backspace, clearCurrent, submit, currentWord, usedTiles };
}
