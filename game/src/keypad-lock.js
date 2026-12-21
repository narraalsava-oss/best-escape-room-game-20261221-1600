// Lock 1/3 — the keypad safe. Four digits, format stated on the lock itself:
// the hours of the four stopped clocks, left to right. Click or type.
import { SAFE_CODE } from './puzzle-chain.js';
import { sfx } from './audio.js';

export function mountKeypad(state, els, onSolved) {
  const { panel, display, grid, msg } = els;
  grid.innerHTML = '';
  const press = (d) => {
    if (state.flags.safeOpen) return;
    if (d === 'C') { state.keypad = ''; sfx.click(); }
    else if (state.keypad.length < 4) { state.keypad += d; sfx.keypad(); }
    sync();
    if (state.keypad.length === 4) {
      if (state.keypad === SAFE_CODE) {
        msg.textContent = 'The safe sighs open.';
        setTimeout(onSolved, 420);
      } else {
        sfx.denied();
        msg.textContent = 'A dull buzz. Wrong hours — check the four clocks.';
        setTimeout(() => { state.keypad = ''; sync(); }, 650);
      }
    }
  };
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].forEach((d) => {
    const b = document.createElement('button');
    b.className = 'kpkey'; b.textContent = d; b.dataset.key = d;
    b.addEventListener('click', () => press(d === '⌫' ? 'C' : d));
    grid.appendChild(b);
  });
  function sync() {
    display.textContent = state.keypad.padEnd(4, '_').split('').join(' ');
  }
  return {
    show() { panel.classList.add('show'); sync(); },
    hide() { panel.classList.remove('show'); },
    typeDigit(d) { press(d); },
    clear() { press('C'); },
    sync,
  };
}
