// Inventory: six labelled slots. Icons are inline SVG drawn for this game,
// so a slot reads at a glance even shrunk to contact-sheet size.
export const ITEMS = {
  magnifier: { name: 'Magnifier', icon: '<circle cx="15" cy="15" r="10" fill="rgba(159,216,210,.35)" stroke="#ffd873" stroke-width="3.4"/><line x1="22" y1="22" x2="32" y2="32" stroke="#c9a24d" stroke-width="5" stroke-linecap="round"/>' },
  windingKey: { name: 'Winding Key', icon: '<circle cx="11" cy="18" r="7" fill="none" stroke="#ffd873" stroke-width="3.4"/><rect x="17" y="16" width="15" height="4.4" fill="#ffd873"/><rect x="25" y="20" width="4" height="8" fill="#ffd873"/><rect x="30" y="20" width="4" height="6" fill="#ffd873"/>' },
  tornNote: { name: 'Torn Note', icon: '<path d="M9 5 h17 l4 6 v20 h-21 z" fill="#ead9ac" stroke="#c9a24d" stroke-width="2"/><path d="M13 15 h14 M13 20 h14 M13 25 h9" stroke="#7a5a24" stroke-width="2.4"/>' },
  brassKey: { name: 'Brass Key', icon: '<circle cx="11" cy="18" r="7.5" fill="none" stroke="#e8c87a" stroke-width="4"/><rect x="17" y="16" width="16" height="4.6" fill="#e8c87a"/><rect x="26" y="20" width="4.2" height="9" fill="#e8c87a"/><rect x="31" y="20" width="4.2" height="6.5" fill="#e8c87a"/>' },
  screwdriver: { name: 'Screwdriver', icon: '<rect x="5" y="15" width="15" height="7" rx="3.5" fill="#b03a3a" stroke="#7a2432" stroke-width="1.6"/><rect x="20" y="17" width="11" height="3.2" fill="#cfd8dc"/><path d="M31 15.6 l4 2.8 -4 2.8 z" fill="#cfd8dc"/>' },
  fuse: { name: 'Fuse', icon: '<rect x="7" y="14" width="5" height="9" fill="#9aa7ad"/><rect x="28" y="14" width="5" height="9" fill="#9aa7ad"/><rect x="12" y="12.5" width="16" height="12" rx="3" fill="rgba(125,240,200,.4)" stroke="#7df0c8" stroke-width="2.2"/><path d="M14 18.5 h4 l2 -3 2 6 2 -3 h4" fill="none" stroke="#7df0c8" stroke-width="2"/>' },
};
export const SLOT_COUNT = 6;

export function renderInventory(state, slotsEl, onSelect) {
  slotsEl.innerHTML = '';
  for (let i = 0; i < SLOT_COUNT; i++) {
    const id = state.items[i];
    const div = document.createElement('div');
    if (!id) {
      div.className = 'slot empty';
      div.innerHTML = '<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="2.6" fill="#e8d9ae"/></svg><div>Empty</div>';
    } else {
      div.className = 'slot' + (state.selected === id ? ' selected' : '');
      div.dataset.item = id;
      div.title = ITEMS[id].name;
      div.innerHTML = `<svg viewBox="0 0 36 36">${ITEMS[id].icon}</svg><div>${ITEMS[id].name}</div>`;
      div.addEventListener('click', () => onSelect(id));
    }
    slotsEl.appendChild(div);
  }
}
