// The rack: twelve letter tiles dealt fresh every round. The deal always hides
// at least one legal play inside it — a "seed word" longer than the last word
// played, containing the round's hot letter — so a round can never be unwinnable.
import { RACK_SIZE } from './config.js';
import { WORD_LIST } from './words.js';

const HOT_LETTERS = 'AEIORSTLNCDUMPGHBF';
const FILLER = 'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';

function countLetters(letters) {
  const counts = new Map();
  for (const letter of letters) counts.set(letter, (counts.get(letter) ?? 0) + 1);
  return counts;
}

// True when every letter of `word` can be taken from the rack, tile for tile.
export function canForm(word, rack) {
  const available = countLetters(rack);
  for (const letter of word) {
    const left = available.get(letter) ?? 0;
    if (left === 0) return false;
    available.set(letter, left - 1);
  }
  return true;
}

// The longest word the rack can spell that contains the hot letter and beats
// the last word's length — used to stage screenshots and to prove a deal is fair.
export function findPlayableWord(rack, hot, minLen) {
  let best = '';
  for (const word of WORD_LIST) {
    if (word.length <= minLen || !word.includes(hot.toLowerCase())) continue;
    if (word.length <= best.length) continue;
    if (canForm(word.toUpperCase(), rack)) best = word;
  }
  return best;
}

export function dealRack(random, prevLen) {
  const hot = random.pick(HOT_LETTERS.split(''));
  const seeds = WORD_LIST.filter(
    (word) => word.length > prevLen && word.length <= 11 && word.includes(hot.toLowerCase()),
  );
  // A seed longer than the last word always exists for prevLen up to 10; the
  // filter falling empty would mean the word book has no such word, so fall
  // back to any long word and take its hot letter from it instead.
  let seed;
  let hotLetter = hot;
  if (seeds.length > 0) {
    seed = random.pick(seeds).toUpperCase();
  } else {
    const long = WORD_LIST.filter((word) => word.length > prevLen);
    seed = random.pick(long).toUpperCase();
    hotLetter = random.pick(seed.split(''));
  }
  const tiles = seed.split('');
  while (tiles.length < RACK_SIZE) tiles.push(FILLER[random.int(FILLER.length)]);
  const rack = random.shuffle(tiles);
  return { rack, hot: hotLetter, seedLength: seed.length };
}
