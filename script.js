const scores = [0, 0];
const frames = [0, 0];
const frameTiles = document.querySelectorAll('#frame-count .frame-tile');
const history = [];
const players = document.querySelectorAll('[data-player]');
const playerNames = Array.from(players, button => button.textContent);
const renameDialog = document.querySelector('.rename-dialog');
const nameInput = document.querySelector('#player-name-input');
let editingPlayer = 0;
const adjustments = document.querySelectorAll('[data-adjust]');
const status = document.querySelector('#status');
const undo = document.querySelector('#undo');
let activePlayer = 0;
let turn = 0;
const themePicker = document.querySelector('.theme-picker');
const themeChoices = document.querySelectorAll('[data-theme-choice]');
const themeKey = 'snooker-counter-theme';

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  themeChoices.forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.themeChoice === theme);
  });
}

try {
  const savedTheme = localStorage.getItem(themeKey);
  if (Array.from(themeChoices).some(button => button.dataset.themeChoice === savedTheme)) {
    applyTheme(savedTheme);
  }
} catch {
  // Theme switching still works when local storage is unavailable.
}

themeChoices.forEach(button => {
  button.addEventListener('click', () => {
    const theme = button.dataset.themeChoice;
    applyTheme(theme);
    themePicker.open = false;
    themePicker.querySelector('summary').focus();
    try {
      localStorage.setItem(themeKey, theme);
    } catch {
      // Keep the current selection for this page.
    }
  });
});

function render(message) {
  frameTiles.forEach((tile, player) => {
    tile.textContent = frames[player];
  });
  const breakPoints = history.reduce((total, entry) =>
    total + (entry.ball && entry.turn === turn ? entry.points : 0), 0);
  players.forEach((button, player) => {
    button.setAttribute('aria-pressed', player === activePlayer);
    const output = document.querySelector('#score-' + player);
    const score = String(scores[player]).padStart(2, '0');
    output.querySelector('span').textContent = score;
    output.style.setProperty('--score-scale', Math.min(1, 2 / score.length));
    const breakDisplay = document.querySelector('#break-' + player);
    breakDisplay.hidden = player !== activePlayer || breakPoints === 0;
    breakDisplay.textContent = breakDisplay.hidden ? '' : 'Break ' + breakPoints;
  });
  adjustments.forEach(button => {
    button.disabled = Number(button.dataset.adjust) < 0 && scores[button.dataset.for] === 0;
  });
  undo.toggleAttribute('data-empty', history.length === 0);
  status.textContent = breakPoints ? message + ' Current break ' + breakPoints + '.' : message;
}

function selectPlayer(player) {
  if (player !== activePlayer) turn += 1;
  activePlayer = player;
  render(playerNames[player] + ' to score.');
}

function scoreMessage(player) {
  return playerNames[player] + ' now has ' + scores[player] + ' points.';
}

function addPoints(player, points, ball = null) {
  scores[player] += points;
  history.push({ player, points, ball, turn });
  render(scoreMessage(player));
}

players.forEach((button, player) => button.addEventListener('click', () => selectPlayer(player)));
document.querySelectorAll('[data-rename]').forEach((button, player) => {
  button.addEventListener('click', () => {
    editingPlayer = player;
    nameInput.value = playerNames[player];
    renameDialog.returnValue = '';
    renameDialog.showModal();
    nameInput.select();
  });
});

renameDialog.addEventListener('close', () => {
  const name = nameInput.value.trim();
  if (renameDialog.returnValue !== 'save' || !name) return;

  const player = editingPlayer;
  playerNames[player] = name;
  players[player].querySelector('span').textContent = name;
  document.querySelector('[data-rename="' + player + '"]').setAttribute('aria-label', 'Edit ' + name + ' name');
  document.querySelector('#score-' + player).setAttribute('aria-label', name + ' score');
  document.querySelector('#history-' + player).setAttribute('aria-label', name + ' potted balls');
  document.querySelector('[data-for="' + player + '"][data-adjust="-1"]').setAttribute('aria-label', 'Subtract one from ' + name);
  document.querySelector('[data-for="' + player + '"][data-adjust="1"]').setAttribute('aria-label', 'Add one to ' + name);
  render(name + ' saved. ' + playerNames[activePlayer] + ' to score.');
});
const endTurn = document.querySelector('#end-turn');
endTurn.addEventListener('click', () => selectPlayer(1 - activePlayer));

adjustments.forEach(button => {
  button.addEventListener('click', () => {
    addPoints(Number(button.dataset.for), Number(button.dataset.adjust));
  });
});

const pots = document.querySelector('#pots');
const keyboardScoring = document.querySelector('#keyboard-scoring');

keyboardScoring.addEventListener('click', () => {
  const enabled = keyboardScoring.getAttribute('aria-pressed') !== 'true';
  keyboardScoring.setAttribute('aria-pressed', enabled);
  keyboardScoring.textContent = enabled ? 'Keys On' : 'Keys Off';
  if (enabled) {
    endTurn.setAttribute('aria-keyshortcuts', 'Space');
    undo.setAttribute('aria-keyshortcuts', 'Backspace');
    status.textContent = 'Keyboard scoring on. Use keys 1 through 7 to pot balls, Space to end the turn, or Backspace to undo.';
  } else {
    endTurn.removeAttribute('aria-keyshortcuts');
    undo.removeAttribute('aria-keyshortcuts');
    status.textContent = 'Keyboard scoring off.';
  }
});

document.addEventListener('keydown', event => {
  if (keyboardScoring.getAttribute('aria-pressed') !== 'true' || renameDialog.open ||
      event.defaultPrevented || event.isComposing ||
      event.ctrlKey || event.altKey || event.metaKey || event.shiftKey ||
      event.target.isContentEditable || event.target.closest('input, textarea, select')) return;
  const action = event.key === ' ' ? endTurn : event.key === 'Backspace' ? undo : null;
  if (action) {
    event.preventDefault();
    if (!event.repeat) action.click();
    return;
  }
  if (event.repeat || !/^[1-7]$/.test(event.key)) return;

  event.preventDefault();
  pots.querySelector('[data-points="' + event.key + '"]').click();
});

pots.addEventListener('click', event => {
  const button = event.target.closest('[data-points]');
  if (!button) return;
  const ball = document.createElement('li');
  ball.className = 'ball';
  ball.style.cssText = button.style.cssText;
  const label = document.createElement('span');
  label.className = 'sr-only';
  label.textContent = button.getAttribute('aria-label');
  ball.append(label);
  document.querySelector('#history-' + activePlayer).append(ball);
  addPoints(activePlayer, Number(button.dataset.points), ball);
});

document.querySelector('#fouls').addEventListener('click', event => {
  const button = event.target.closest('[data-points]');
  if (button) addPoints(1 - activePlayer, Number(button.dataset.points));
});

undo.addEventListener('click', () => {
  if (history.length === 0) {
    status.textContent = 'No moves to undo.';
    return;
  }
  const { player, points, ball } = history.pop();
  scores[player] -= points;
  ball?.remove();
  render('Score undone. ' + scoreMessage(player));
});

function resetFrame(message = playerNames[0] + ' to score.') {
  scores.fill(0);
  history.length = 0;
  activePlayer = 0;
  turn = 0;
  players.forEach((_, player) => document.querySelector('#history-' + player).replaceChildren());
  render(message);
}

document.querySelector('#finish-frame').addEventListener('click', () => {
  if (scores[0] === scores[1]) {
    window.alert('The frame is tied. Set a winning score before finishing the frame.');
    return;
  }
  const winner = scores[0] > scores[1] ? 0 : 1;
  if (!window.confirm('Award the frame to ' + playerNames[winner] + ' and start the next frame?')) return;
  frames[winner] += 1;
  resetFrame(playerNames[winner] + ' won the frame. ' + playerNames[0] + ' to score.');
});

document.querySelector('#reset').addEventListener('click', () => {
  if ((history.length || frames.some(Boolean)) && !window.confirm('Reset scores and frame wins to start a new match?')) return;
  frames.fill(0);
  resetFrame();
  const menu = document.querySelector('.settings-menu');
  menu.open = false;
  menu.querySelector('summary').focus();
});
