import { icon, portrait } from './graphics.js';
import { date, kinds, layers, matches, people, period, predecessors, states, successors } from './plan.js';
import { registerFinixMap } from './routes.js';

export const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export function toolbar() {
  return `<header class="finix-bar">
    <div class="finix-brand"><span class="ct-relay-mark" aria-hidden="true"></span>finix</div>
    <span class="finix-studio">Studio Nord</span>
    <div role="group" aria-label="Projektansicht" class="finix-views">
      <button type="button" data-action="plan">${icon('plan')}Netzplan</button>
      <button type="button" data-action="board">${icon('board')}Board</button>
    </div>
    <div class="finix-tools">
      <button class="finix-team" type="button" data-action="team" aria-label="Team und Zuständigkeiten" title="Team und Zuständigkeiten">
        ${people.map(portrait).join('')}
      </button>
      <button type="button" aria-label="Farbschema" title="Farbschema" data-action="theme">${icon('theme', 19)}</button>
      <button type="button" aria-label="Vollbild" title="Vollbild" data-action="expand">${icon('expand', 19)}</button>
    </div>
  </header>`;
}

export function header({ items, filters }) {
  const count = items.filter(item => item.state === 'done').length;
  const blocked = items.filter(item => item.state === 'blocked').length;
  const active = Object.values(filters).filter(Boolean).length;
  return `<div class="finix-summary">
    <h1 class="ct-relay-title">Website-Relaunch</h1>
    <div class="finix-progress">
      <span class="finix-progress-track" aria-hidden="true"><span style="width: ${count / items.length * 100}%"></span></span>
      <span>${count} von ${items.length} erledigt</span>
      ${blocked ? `<button type="button" data-action="blockers">${icon('blocked', 16)}${blocked} blockiert</button>` : ''}
    </div>
  </div>
  <div class="finix-actions">
    <button class="ct-relay-action" type="button" data-action="filter">${icon('filter')}Filter${active ? ' (' + active + ')' : ''}</button>
    <button class="ct-relay-action ct-relay-action--primary" type="button" data-action="add">${icon('plus')}Baustein<span class="finix-sr"> hinzufügen</span></button>
  </div>`;
}

const routeState = item => ({ pending: 'pending', blocked: 'blocked' }[item.state] || 'active');
const list = items => items.map(item => escape(item.title) + ' (' + item.owner + ')').join(', ');
const stepCount = item => item.checked.filter(Boolean).length + '/' + item.steps.length;

export function stop(item, { items, selected, today, uid }, geometry = null) {
  const before = predecessors(items, item);
  const next = successors(items, item.id);
  const late = item.state !== 'done' && item.end && item.end < today;
  const connections = [];
  const incoming = before.filter(other => geometry?.visible.includes(other)).map(routeState);
  if (incoming.length) {
    const state = incoming.includes('blocked') ? 'blocked' : incoming[0];
    connections.push(`data-in="${state}"`);
  }
  if (next.some(other => geometry?.visible.includes(other))) connections.push(`data-out="${routeState(item)}"`);
  return `<button type="button" class="ct-relay-node" data-id="${item.id}" data-kind="${item.kind}"
      data-state="${item.state}" aria-pressed="${item.id === selected}" ${uid ? `aria-controls="${uid}-details"` : ''}
      ${connections.join(' ')} ${geometry?.position || ''}>
    <span class="ct-relay-node__head">
      <span class="ct-relay-node__title">${escape(item.title)}</span>
      <span title="${kinds[item.kind]}">
        ${item.kind === 'milestone' ? '<span aria-hidden="true" class="ct-relay-flag"></span>' : item.kind === 'decision' ? icon('decision', 16) : ''}
        <span class="finix-sr">${kinds[item.kind]}</span>
      </span>
    </span>
    <span class="ct-relay-status">${icon(item.state, 15)}${states[item.state]}</span>
    <span class="ct-relay-node__foot">
      <span class="finix-person">${portrait(item.owner)}${item.owner}</span>
      ${late ? `<span class="finix-late">${icon('calendar', 15)}Überfällig</span>`
        : item.steps.length ? `<span class="finix-count">${icon('list', 16)}<span class="finix-sr">Schritte erledigt</span>${stepCount(item)}</span>` : ''}
    </span>
    <span class="finix-context">
      ${period(item)}
      ${before.length ? `<span>Nach ${list(before)}</span>` : ''}
      ${next.length ? `<span class="finix-next">Danach ${list(next)}</span>` : ''}
    </span>
  </button>`;
}

function stageDate(column, today) {
  const dates = column.flatMap(item => [item.start, item.end]).filter(Boolean).sort();
  const start = dates.at(0);
  const end = dates.at(-1);
  const current = start <= today && today <= end;
  return `<div class="finix-period" ${current ? 'aria-current="date"' : ''}>
    <span>${current ? 'Heute · ' + date(today) : period({ start, end })}</span>
  </div>`;
}

function map(state, visible) {
  registerFinixMap();
  const columns = layers(state.items).map(column => column.filter(item => visible.includes(item)))
    .filter(column => column.length);
  const breadth = Math.max(...columns.map(column => column.length));
  const connections = visible.flatMap(item => predecessors(visible, item).map(from =>
    `<path class="ct-relay-route" data-state="${routeState(from)}" data-from="${from.id}" data-to="${item.id}"/>
     <path class="ct-relay-direction" d="${from.state === 'blocked' ? 'M-4 -5h2.5V5H-4ZM1.5 -5H4V5H1.5Z' : 'M-3.5 -5 4 0 -3.5 5Z'}"/>`));
  return `<finix-map class="ct-relay-map" style="--layers: ${columns.length}; --lanes: ${breadth * 2}"
      ${columns.length > 5 ? 'data-long' : ''} ${breadth > 2 ? 'data-wide' : ''}>
    <svg class="ct-relay-routes" aria-hidden="true" focusable="false">${connections.join('')}</svg>
    <div class="finix-timeline">${columns.map(column => stageDate(column, state.today)).join('')}</div>
    ${columns.map((column, i) => column.map((item, j) => {
      const row = breadth - column.length + 2 * j + 1;
      const geometry = `style="--layer: ${i + 1}; --lane: ${row}" data-layer="${i}"`;
      return stop(item, state, { position: geometry, visible });
    }).join('')).join('')}
  </finix-map>`;
}

function board(state, visible) {
  return `<div class="finix-board">${Object.entries(states).map(([key, label]) => {
    const cards = visible.filter(item => item.state === key);
    return `<section class="finix-lane">
      <h2 data-state="${key}">${icon(key)}${label} <span>${cards.length}</span></h2>
      ${cards.map(item => stop(item, state)).join('')}
      <button type="button" class="finix-add" data-action="add" data-state="${key}">${icon('plus')} Karte<span class="finix-sr"> hinzufügen, ${label}</span></button>
    </section>`;
  }).join('')}</div>`;
}

export function overview(state) {
  const { items, filters, view } = state;
  const visible = items.filter(item => matches(items, item, filters));
  const filtered = Object.values(filters).some(Boolean);
  return `${filtered ? `<div class="finix-result">${visible.length ? visible.length + ' von ' + items.length + ' Bausteinen' : 'Keine passenden Bausteine'}
      <button type="button" data-action="reset">${icon('close', 16)}Filter zurücksetzen</button></div>` : ''}
    ${visible.length ? (view === 'board' ? board(state, visible) : map(state, visible)) : ''}`;
}

function relation(label, items) {
  if (!items.length) return '';
  return `<div class="finix-links"><h3>${label}</h3>
    ${items.map(item => `<button type="button" data-go="${item.id}" data-state="${item.state}">
      ${icon(item.state, 17)}
      <span>${escape(item.title)} · ${item.owner}<span class="finix-sr">, ${states[item.state]}</span></span>${icon('arrow', 15)}
    </button>`).join('')}
  </div>`;
}

export function detail({ items, selected, uid, today }) {
  const item = items.find(task => task.id === selected);
  if (!item) return '';
  const before = predecessors(items, item);
  const open = before.filter(other => other.state !== 'done');
  const next = successors(items, item.id);
  const late = item.end && item.end < today && item.state !== 'done';
  return `<div class="finix-info">
      <div class="finix-kicker">${icon(item.kind, 17)}${kinds[item.kind]}</div>
      <h2 id="${uid}-name">${escape(item.title)}</h2>
      <span class="finix-person">${portrait(item.owner)}${item.owner} · ${states[item.state]}</span>
      <span class="finix-dates ${late ? 'finix-late' : ''}">${icon('calendar', 16)}${period(item)}${late ? ' · Überfällig' : ''}</span>
      <button class="ct-relay-action" type="button" data-action="edit">${icon('edit', 16)}Bearbeiten</button>
    </div>
    <div>
      <h3>Teilschritte <span>${stepCount(item)}</span></h3>
      ${item.steps.map((name, i) => `<label class="finix-step">
        <input type="checkbox" data-index="${i}" ${item.checked[i] ? 'checked' : ''}>
        <span>${escape(name)}</span>
      </label>`).join('') || '<p>Keine Teilschritte</p>'}
      <button type="button" class="finix-inline" data-action="step">${icon('plus', 16)} Teilschritt</button>
    </div>
    <div>
      ${relation('Wartet auf', open)}
      ${relation('Voraussetzung erfüllt', before.filter(other => other.state === 'done'))}
      ${relation(item.state === 'blocked' ? 'Blockiert' : 'Danach', next)}
      ${!before.length && !next.length ? '<h3>Abhängigkeiten</h3><p>Unabhängiger Baustein</p>' : ''}
      <button type="button" class="finix-inline" data-action="next">${icon('plus', 16)} Nachfolger</button>
    </div>
    <div>
      <h3>${icon('note', 17)}Notiz</h3>
      <p class="finix-note">${escape(item.note || 'Noch keine Notiz')}</p>
      <button type="button" class="finix-inline" data-action="note">${item.note ? 'Notiz bearbeiten' : 'Notiz hinzufügen'}</button>
      ${item.issue ? `<a href="${escape(item.issue)}" target="_blank" rel="noopener noreferrer">GitHub Issue ${icon('link', 15)}</a>` : ''}
    </div>`;
}
