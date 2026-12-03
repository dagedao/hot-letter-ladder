// Renders the whole game into the DOM: title screen, play screen, end screen.
// Every screen carries the rules, so a screenshot alone explains the game.
import { LIVES, MIN_WORD_LEN, ROUNDS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

function hearts(lives) {
  return '♥'.repeat(lives) + '♡'.repeat(Math.max(0, LIVES - lives));
}

export function createRenderer(app, status) {
  const titlePanel = el('div', 'panel');
  const playPanel = el('div', 'panel');
  const endPanel = el('div', 'panel');

  function renderTitle(game) {
    titlePanel.innerHTML = '';
    titlePanel.appendChild(el('h2', '', 'How to play'));
    const rules = el('ol', 'rules');
    const items = [
      'Each round you get a rack of 12 letter tiles.',
      'Spell a word from the rack. It MUST contain the round’s HOT letter.',
      'Each word must be LONGER than the word before it. The ladder climbs every round.',
      'A word that breaks a rule costs a life. You have 3 lives. Clear all 5 rounds to win.',
    ];
    for (const item of items) {
      const li = document.createElement('li');
      li.textContent = item;
      rules.appendChild(li);
    }
    titlePanel.appendChild(rules);
    const controls = el('p', '', '');
    controls.innerHTML = 'Controls: type letters or click tiles · <span class="kbd">Enter</span> plays your word · <span class="kbd">Backspace</span> takes a letter back';
    titlePanel.appendChild(controls);
    const twist = el('p', '', 'The twist: length is the ladder. A short word early is safe; a long word early leaves nowhere to climb.');
    titlePanel.appendChild(twist);
    const start = el('button', 'big', '▶  Start climbing');
    start.id = 'start-button';
    const wrap = el('div', 'center');
    wrap.appendChild(start);
    titlePanel.appendChild(wrap);
    if (game.best > 0) {
      titlePanel.appendChild(el('p', 'center', `Best score so far: ${game.best}`));
    }
  }

  function renderPlay(game, api) {
    playPanel.innerHTML = '';
    const hotline = el('div', 'hotline');
    const badge = el('div', 'hotbadge');
    badge.appendChild(el('span', 'label', 'Hot letter'));
    badge.appendChild(el('span', 'letter', game.hot));
    hotline.appendChild(badge);
    const beat = el('div', 'beatline');
    beat.innerHTML = `Beat <b>${game.beat}</b> letters`;
    hotline.appendChild(beat);
    if (game.prevWord) {
      hotline.appendChild(el('div', 'prevline', `Last word: ${game.prevWord} (${game.prevWord.length})`));
    } else {
      hotline.appendChild(el('div', 'prevline', `First word: any length from ${MIN_WORD_LEN} up`));
    }
    playPanel.appendChild(hotline);

    const wordline = el('div', 'wordline');
    if (game.current.length === 0) {
      wordline.appendChild(el('span', 'empty', 'type or tap letters to spell your word…'));
    } else {
      for (const pick of game.current) {
        const span = el('span', pick.letter === game.hot ? 'hotletter' : '', pick.letter);
        wordline.appendChild(span);
      }
    }
    playPanel.appendChild(wordline);

    const rack = el('div', 'rack');
    const used = api.usedTiles();
    game.rack.forEach((letter, i) => {
      const tile = el('button', `tile${used.has(i) ? ' used' : ''}${letter === game.hot ? ' hot' : ''}`, letter);
      tile.dataset.tile = String(i);
      rack.appendChild(tile);
    });
    playPanel.appendChild(rack);

    const message = el('p', `message ${game.messageKind}`, game.message);
    playPanel.appendChild(message);

    const controls = el('div', 'controls');
    const play = el('button', 'big', 'Play word  (Enter)');
    play.id = 'play-button';
    const clear = el('button', 'ghost', 'Clear');
    clear.id = 'clear-button';
    controls.appendChild(play);
    controls.appendChild(clear);
    playPanel.appendChild(controls);

    if (game.played.length > 0) {
      const played = el('p', 'played');
      played.innerHTML = `Words played: <b>${game.played.join(' · ')}</b>`;
      playPanel.appendChild(played);
    }
  }

  function renderEnd(game) {
    endPanel.innerHTML = '';
    endPanel.appendChild(el('h2', 'center', game.won ? '🏆 Ladder complete!' : 'The ladder ends here'));
    endPanel.appendChild(el('p', 'end-score', ''));
    const score = endPanel.querySelector('.end-score');
    score.innerHTML = `Final score: <b>${game.score}</b>`;
    const words = el('p', 'center', game.played.length > 0
      ? `Your ladder: ${game.played.join(' → ')}`
      : 'No word made it onto the ladder this time.');
    endPanel.appendChild(words);
    endPanel.appendChild(el('p', 'center', game.won
      ? `You cleared all ${ROUNDS} rounds. Every word beat the last — that is the whole game.`
      : `You reached round ${game.round} of ${ROUNDS} with ${game.score} points. The ladder only climbs — next time, save the long words for late.`));
    const again = el('button', 'big', '↻  Climb again');
    again.id = 'again-button';
    const wrap = el('div', 'center');
    wrap.appendChild(again);
    endPanel.appendChild(wrap);
  }

  function draw(game, api) {
    app.innerHTML = '';
    const header = el('header');
    const title = el('h1');
    title.innerHTML = 'HOT LETTER <span class="hot">LADDER</span>';
    header.appendChild(title);
    const stats = el('div', 'stats');
    stats.innerHTML = `Round <b>${game.round}/${ROUNDS}</b> · Score <b>${game.score}</b> · <span class="lives">${hearts(game.lives)}</span>`;
    header.appendChild(stats);
    app.appendChild(header);
    app.appendChild(el('p', 'subtitle', 'Every word must hold the hot letter — and be longer than the word before it.'));
    if (game.screen === SCREEN_TITLE) {
      renderTitle(game);
      app.appendChild(titlePanel);
    } else if (game.screen === SCREEN_PLAY) {
      renderPlay(game, api);
      app.appendChild(playPanel);
    } else if (game.screen === SCREEN_OVER) {
      renderEnd(game);
      app.appendChild(endPanel);
    }
    status.textContent = game.screen === SCREEN_PLAY
      ? `Round ${game.round} of ${ROUNDS}. Hot letter ${game.hot}. Beat ${game.beat} letters. Score ${game.score}. Lives ${game.lives}.`
      : game.screen === SCREEN_TITLE
        ? 'Hot Letter Ladder. Press Start to play.'
        : `Game over. Final score ${game.score}.`;
  }

  return { draw };
}
