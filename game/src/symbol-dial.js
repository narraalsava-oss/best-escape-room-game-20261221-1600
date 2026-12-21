// Lock 3/3 — the symbol dial. Three wheels, six symbols each; the order is
// the one the rug border has been showing all along: moon, gear, key.
// The dial only turns once the fuse gives it power.
import { DIAL_ORDER, DIAL_SYMBOLS } from './puzzle-chain.js';
import { sfx } from './audio.js';

const SYMBOL_SVG = {
  moon: '<path d="M44 8 a26 26 0 1 0 14 46 a21 21 0 1 1 -14 -46z" fill="#3a2a12"/>',
  gear: '<g fill="#3a2a12"><circle cx="32" cy="32" r="19"/><rect x="28" y="3" width="8" height="12"/><rect x="28" y="49" width="8" height="12"/><rect x="3" y="28" width="12" height="8"/><rect x="49" y="28" width="12" height="8"/><rect x="28" y="3" width="8" height="12" transform="rotate(45 32 32)"/><rect x="28" y="49" width="8" height="12" transform="rotate(45 32 32)"/><rect x="3" y="28" width="12" height="8" transform="rotate(45 32 32)"/><rect x="49" y="28" width="12" height="8" transform="rotate(45 32 32)"/></g><circle cx="32" cy="32" r="8.5" fill="#f2e3bd"/>',
  key: '<circle cx="20" cy="32" r="12" fill="none" stroke="#3a2a12" stroke-width="7"/><rect x="30" y="28.5" width="27" height="7" fill="#3a2a12"/><rect x="45" y="35" width="6" height="13" fill="#3a2a12"/><rect x="54" y="35" width="6" height="10" fill="#3a2a12"/>',
  star: '<path d="M32 5 l8 18 19 2 -14 13 4 19 -17 -10 -17 10 4 -19 -14 -13 19 -2z" fill="#3a2a12"/>',
  rook: '<g fill="#3a2a12"><rect x="16" y="8" width="32" height="12"/><rect x="16" y="8" width="9" height="18"/><rect x="27.5" y="8" width="9" height="18"/><rect x="39" y="8" width="9" height="18"/><path d="M20 26 h24 l4 24 h-32z"/><rect x="14" y="50" width="36" height="8"/></g>',
  knight: '<path d="M18 58 V34 L28 8 L38 16 L52 30 L42 38 L32 32 L38 58z" fill="#3a2a12"/>',
};

export function mountDial(state, els, onSolved) {
  const { panel, wheels, openBtn, msg, sub } = els;
  function render() {
    wheels.innerHTML = '';
    state.dial.forEach((pos, i) => {
      const name = DIAL_SYMBOLS[pos];
      const div = document.createElement('div');
      div.className = 'wheel' + (state.flags.fuseIn ? '' : ' dead');
      div.dataset.wheel = i;
      div.innerHTML = `<div class="arrows">▲ click to turn</div>
        <svg viewBox="0 0 64 64">${SYMBOL_SVG[name]}</svg>
        <div class="wname">${name.toUpperCase()}</div>`;
      div.addEventListener('click', () => turn(i));
      wheels.appendChild(div);
    });
    sub.textContent = state.flags.fuseIn
      ? 'Three wheels, lit and humming. Click a wheel to turn it — the rug remembers the order.'
      : 'Three wheels, dark and dead. The dial needs power before it will turn.';
  }
  function turn(i) {
    if (!state.flags.fuseIn) { sfx.denied(); msg.textContent = 'It will not budge. No power.'; return; }
    state.dial[i] = (state.dial[i] + 1) % DIAL_SYMBOLS.length;
    sfx.turn(); render();
  }
  openBtn.addEventListener('click', () => {
    if (!state.flags.fuseIn) { sfx.denied(); msg.textContent = 'Nothing. The fuse panel beside the dial is still shut.'; return; }
    const guess = state.dial.map((p) => DIAL_SYMBOLS[p]);
    if (guess.join() === DIAL_ORDER.join()) {
      msg.textContent = 'Moon, gear, key — the door rolls open on dawn.';
      setTimeout(onSolved, 500);
    } else {
      sfx.denied();
      msg.textContent = 'A heavy clunk, and it resets its pride. Wrong order — look at the rug.';
    }
  });
  return {
    show() { panel.classList.add('show'); render(); },
    hide() { panel.classList.remove('show'); },
    render,
    turn,
  };
}
