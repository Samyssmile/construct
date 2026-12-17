// The specimen keeps one project in memory. Both presentations read these records.
export const people = ['Mira', 'Jonas', 'Lea', 'Sam'];
export const states = { pending: 'Offen', active: 'In Arbeit', blocked: 'Blockiert', done: 'Erledigt' };
export const kinds = { task: 'Aufgabe', decision: 'Entscheidung', milestone: 'Meilenstein' };

// Use calendar days, including on the two Sundays when the clock changes.
export function calendar(now) {
  const localDay = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const day = offset => new Date(localDay + offset * 86400000).toISOString().slice(0, 10);
  const monday = 1 - (now.getDay() || 7);
  const week = (offset, weekday = 0) => day(monday + offset * 7 + weekday);
  return { today: day(0), yesterday: day(-1), week };
}

const formatter = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'short', timeZone: 'UTC' });
export const date = value => value ? formatter.format(new Date(value)) : '';
export function period({ start, end }) {
  if (!start && !end) return 'Ohne Termin';
  if (!start) return 'Bis ' + date(end);
  if (!end) return 'Ab ' + date(start);
  if (start === end) return date(start);
  return (start.slice(0, 7) === end.slice(0, 7) ? Number(start.slice(-2)) + '.' : date(start)) + ' – ' + date(end);
}

export function project({ week, yesterday }) {
  return [
    {
      id: 'kickoff', title: 'Kick-off', kind: 'milestone', owner: 'Sam',
      state: 'done', after: [], start: week(-2), end: week(-2),
      steps: ['Zielgruppe festlegen', 'Umfang abstimmen'], checked: [true, true],
    },
    {
      id: 'wireframes', title: 'Wireframes', kind: 'task', owner: 'Mira',
      state: 'done', after: ['kickoff'], start: week(-1), end: week(-1, 3),
      steps: ['Navigation', 'Startseite', 'Detailseiten'], checked: [true, true, true],
    },
    {
      id: 'copy', title: 'Webtexte', kind: 'task', owner: 'Lea',
      state: 'done', after: ['kickoff'], start: week(-1), end: week(-1, 4),
      steps: ['Startseite', 'Über uns', 'Kontakt', 'Projekte'], checked: [true, true, true, true],
    },
    {
      id: 'design', title: 'UI-Design', kind: 'task', owner: 'Mira',
      state: 'active', after: ['wireframes'], start: week(0), end: week(0, 6),
      steps: ['Typografie festlegen', 'Komponenten gestalten', 'Mobile Navigation prüfen'],
      checked: [true, true, false],
      note: 'Die Navigation braucht noch einen Tastaturtest. Jonas übernimmt danach die Umsetzung.',
    },
    {
      id: 'approval', title: 'Textfreigabe', kind: 'decision', owner: 'Sam',
      state: 'blocked', after: ['copy'], start: week(-1, 4), end: yesterday,
      steps: ['Webtexte prüfen', 'Freigabe erteilen'], checked: [true, false],
      note: 'Das Kundenstatement fehlt noch. Sam klärt die Freigabe mit der Redaktion.',
    },
    {
      id: 'code', title: 'Frontend', kind: 'task', owner: 'Jonas',
      state: 'pending', after: ['design'], start: week(1), end: week(1, 4),
      steps: ['Komponenten umsetzen', 'Seiten verbinden', 'Tastaturtest'], checked: [false, false, false],
    },
    {
      id: 'content', title: 'Inhaltspflege', kind: 'task', owner: 'Lea',
      state: 'pending', after: ['approval', 'design'], start: week(1), end: week(1, 4),
      steps: ['Texte einpflegen', 'Bildrechte prüfen'], checked: [false, false],
    },
    {
      id: 'launch', title: 'Go-live', kind: 'milestone', owner: 'Jonas',
      state: 'pending', after: ['code', 'content'], start: week(2, 1), end: week(2, 1),
      steps: ['Live schalten', 'Links testen'], checked: [false, false],
    },
  ];
}

export const successors = (items, id) => items.filter(item => item.after.includes(id));
export const predecessors = (items, item) => items.filter(other => item.after.includes(other.id));

export function descendants(items, id) {
  const result = new Set([id]);
  for (const current of result) {
    for (const item of successors(items, current)) result.add(item.id);
  }
  return result;
}

// Longest path assigns each stop to a layer after all of its predecessors.
// Keep original order within a layer and retain edges when stacking at high zoom.
export function layers(items) {
  const placed = new Set();
  const columns = [];
  while (placed.size < items.length) {
    const next = items.filter(item => !placed.has(item.id) && item.after.every(id => placed.has(id)));
    if (!next.length) throw new Error('Zirkuläre oder unbekannte Abhängigkeit');
    columns.push(next);
    next.forEach(item => placed.add(item.id));
  }
  return columns;
}

export function matches(items, item, { owner, state, relation }) {
  const ready = predecessors(items, item).every(other => other.state === 'done');
  return (!owner || item.owner === owner) && (!state || item.state === state)
    && (!relation || (relation === 'ready' ? ready && item.state !== 'done' && item.state !== 'blocked'
      : relation === 'waiting' ? !ready : item.state !== 'done' && successors(items, item.id).length > 0));
}
