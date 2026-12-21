// The journal: every clue the player has worked out, kept in ink so the
// chain can be re-read instead of memorised.
export function renderJournal(state, listEl) {
  listEl.innerHTML = '';
  if (!state.journal.length) {
    const li = document.createElement('li');
    li.className = 'none';
    li.textContent = 'Nothing yet. Explore the room — the desk looks promising.';
    listEl.appendChild(li);
    return;
  }
  for (const entry of state.journal) {
    const li = document.createElement('li');
    li.textContent = entry;
    listEl.appendChild(li);
  }
}
