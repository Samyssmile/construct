import { descendants, kinds, people, states } from './plan.js';
import { icon, portrait } from './graphics.js';
import { escape } from './views.js';

const owners = Object.fromEntries(people.map(person => [person, person]));

function select(label, name, values, current) {
  return `<label class="finix-field">${label}
    <select name="${name}">${Object.entries(values).map(([key, text]) =>
      `<option value="${key}" ${key === current ? 'selected' : ''}>${text}</option>`).join('')}
    </select>
  </label>`;
}

export function dialog(uid, title, content, submit = 'Speichern') {
  return `<form>
    <div class="finix-dialog-title">
      <h2 id="${uid}-dialog">${escape(title)}</h2>
      <button type="button" class="ct-relay-action ct-relay-action--icon" data-action="close" aria-label="Schließen">${icon('close')}</button>
    </div>
    ${content}
    <p role="alert"></p>
    ${submit ? `<div class="finix-buttons">
      <button class="ct-relay-action" type="button" data-action="close">Abbrechen</button>
      <button class="ct-relay-action ct-relay-action--primary" type="submit">${submit}</button>
    </div>` : ''}
  </form>`;
}

export function filterForm({ owner, state, relation }) {
  return `${select('Verantwortlich', 'owner', { '': 'Alle im Team', ...owners }, owner)}
    ${select('Status', 'state', { '': 'Alle Status', ...states }, state)}
    ${select('Abhängigkeit', 'relation', {
      '': 'Alle Verbindungen', ready: 'Kann weiterarbeiten', waiting: 'Wartet auf andere', needed: 'Andere warten darauf',
    }, relation)}
    <button type="button" data-action="reset">Filter zurücksetzen</button>`;
}

export function team(items) {
  return people.map(person => {
    const assigned = items.filter(item => item.owner === person);
    return `<button type="button" class="finix-member" data-person="${person}">
      ${portrait(person)}<span>${person} · ${assigned.length} Bausteine</span>${icon('arrow')}
    </button>`;
  }).join('');
}

export function themeForm() {
  return select('Darstellung', 'theme', {
    '': 'Automatisch', light: 'Hell', dark: 'Dunkel',
    'high-contrast': 'Hoher Kontrast · hell', 'high-contrast-dark': 'Hoher Kontrast · dunkel',
  });
}

export function editForm(items, item) {
  const excluded = descendants(items, item.id);
  const choices = items.filter(other => !excluded.has(other.id));
  return `<label class="finix-field">Titel
      <input name="title" value="${escape(item.title)}" maxlength="80" required pattern=".*\\S.*" autofocus>
    </label>
    <div class="finix-pair">
      ${select('Typ', 'kind', kinds, item.kind)}
      ${select('Verantwortlich', 'owner', owners, item.owner)}
      ${select('Status', 'state', states, item.state)}
    </div>
    <div class="finix-pair">
      <label class="finix-field">Start<input type="date" name="start" value="${item.start || ''}"></label>
      <label class="finix-field">Ende<input type="date" name="end" value="${item.end || ''}"></label>
    </div>
    <fieldset class="finix-choices"><legend>Benötigt vorher</legend>
      ${choices.map(other => `<label><input type="checkbox" name="after" value="${other.id}"
        ${item.after.includes(other.id) ? 'checked' : ''}>${escape(other.title)}</label>`).join('') || '<p>Keine möglichen Vorgänger</p>'}
    </fieldset>
    <label class="finix-field">GitHub Issue (optional)
      <input name="issue" type="url" placeholder="https://github.com/…/issues/42"
        value="${escape(item.issue || '')}" pattern="https://github\\.com/[a-zA-Z0-9\\-]+/[\\w.\\-]+/issues/[1-9][0-9]*([?#].*)?"
        title="Link zu einem GitHub Issue, etwa https://github.com/team/projekt/issues/42">
    </label>`;
}

export async function mountNote(host, item) {
  const [{ createEditor, Locale }, { TextFormattingPlugin }] = await Promise.all([
    import('@notectl/core'), import('@notectl/core/plugins/text-formatting'),
  ]);
  if (!host.isConnected) return;
  const editor = await createEditor({
    toolbar: [[new TextFormattingPlugin()]],
    locale: Locale.DE,
    theme: getComputedStyle(host).colorScheme === 'dark' ? 'dark' : 'light',
    placeholder: 'Notiz zum Baustein …',
  });
  if (!host.isConnected) {
    await editor.destroy();
    return;
  }
  host.replaceChildren(editor);
  if (item.document) editor.setJSON(item.document);
  else editor.setText(item.note || '');
  return editor;
}
