const icons = {
  plan: '<path d="M6 17c7 0 5-10 12-10M6 17h12"/><circle cx="4" cy="17" r="2"/><circle cx="20" cy="7" r="2"/><circle cx="20" cy="17" r="2"/>',
  board: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16m6-16v16"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
  collapse: '<path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/>',
  theme: '<circle cx="12" cy="12" r="9"/><path fill="currentColor" d="M12 3a9 9 0 0 1 0 18Z"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  filter: '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>',
  edit: '<path d="M15 5l4 4M4 20l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15Z"/>',
  close: '<path d="M5 5l14 14m0-14L5 19"/>',
  arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  list: '<path d="m2 6 2 2 4-4M2 16l2 2 4-4m3-8h10m-10 10h10"/>',
  task: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12 3 3 5-6"/>',
  milestone: '<path d="M5 21V4c6-4 9 4 15 0v10c-6 4-9-4-15 0" fill="currentColor"/>',
  decision: '<path d="M12 2 22 12 12 22 2 12Z"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
  done: '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M1 12a11 11 0 1 0 22 0 11 11 0 1 0-22 0m5.1.1 1.8-1.8 2.8 2.8 5.6-5.6 1.8 1.8-7.4 7.4Z"/>',
  active: '<circle cx="12" cy="12" r="9"/><path d="M12 6a6 6 0 0 1 0 12Z" fill="currentColor" stroke="none"/>',
  pending: '<circle cx="12" cy="12" r="9"/>',
  blocked: '<circle cx="12" cy="12" r="9"/><path stroke-width="2.4" d="M8 12h8"/>',
  note: '<path d="M4 4h16v11l-5 5H4Z M14 20v-6h6M8 9h7"/>',
  link: '<path d="M14 4h6v6M20 4l-9 9M9 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>',
};

export function icon(name, size = 18) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
}

// The same initial and tint identify each sample team member in every view.
const initials = { Mira: 'M', Jonas: 'J', Lea: 'L', Sam: 'S' };

export function portrait(name) {
  return `<span class="finix-face" data-person-initial="${initials[name]}" aria-hidden="true">${initials[name]}</span>`;
}
