import { calendar, matches, project } from './plan.js';
import { icon } from './graphics.js';
import { dialog, editForm, filterForm, mountNote, team, themeForm } from './forms.js';
import { detail, header, overview, toolbar } from './views.js';

let instance = 0;

export function createRelayShowcase({ view = 'plan', now = new Date() } = {}) {
  const uid = 'finix-' + ++instance;
  const time = calendar(now);
  const state = {
    uid, view, items: project(time), today: time.today,
    selected: 'design', filters: {},
  };
  const root = document.createElement('div');
  root.lang = 'de';
  root.className = 'ct-relay finix';
  root.innerHTML = `
    <a class="finix-skip" href="#${uid}-details" target="_self">Zum ausgewählten Baustein</a>
    ${toolbar()}
    <main>
      <div class="finix-heading"></div>
      <div class="finix-workspace">
        <section class="finix-overview"></section>
        <section class="finix-detail" id="${uid}-details" aria-labelledby="${uid}-name" tabindex="-1"></section>
      </div>
    </main>
    <div class="finix-sr" role="status"></div>
    <dialog class="finix-dialog" aria-labelledby="${uid}-dialog"></dialog>`;
  const find = selector => root.querySelector(selector);
  const area = find('.finix-overview');
  const panel = find('.finix-detail');
  const modal = find('dialog');
  const current = () => state.items.find(item => item.id === state.selected);
  const announce = message => { find('[role=status]').textContent = message; };
  const focusNode = () => find(`[data-id="${state.selected}"]`)?.focus();

  function renderDetails() {
    for (const route of area.querySelectorAll('.ct-relay-route')) {
      const { from, to } = route.dataset;
      route.toggleAttribute('data-linked', from === state.selected || to === state.selected);
    }
    panel.hidden = !current();
    panel.innerHTML = current() ? detail(state) + `
      <button class="finix-return" type="button" data-action="back">Zum Baustein zurück</button>` : '';
    find('.finix-skip').hidden = panel.hidden;
  }

  function render() {
    const visible = state.items.filter(item => matches(state.items, item, state.filters));
    if (!visible.includes(current())) state.selected = visible[0]?.id;
    for (const button of root.querySelectorAll('.finix-views button')) {
      button.setAttribute('aria-pressed', String(button.dataset.action === state.view));
    }
    find('.finix-heading').innerHTML = header(state);
    area.setAttribute('aria-label', state.view === 'plan' ? 'Netzplan' : 'Board');
    area.innerHTML = overview(state);
    renderDetails();
    return visible.length;
  }

  function choose(id) {
    state.selected = id;
    panel.removeAttribute('data-return');
    if (!find(`[data-id="${id}"]`)) {
      state.filters = {};
      render();
    } else {
      for (const node of area.querySelectorAll('[data-id]')) {
        node.setAttribute('aria-pressed', String(node.dataset.id === id));
      }
      renderDetails();
    }
    announce(`Details zu ${current().title}, verantwortlich ist ${current().owner}.`);
    // On a tall board, scrolling to the details can hide the focused card.
    // Transfer focus along with the viewport and offer a direct way back.
    const nodeTop = find(`[data-id="${id}"]`).getBoundingClientRect().top;
    const distance = panel.getBoundingClientRect().bottom - nodeTop;
    if (distance + 24 > window.innerHeight || getComputedStyle(find('.finix-return')).display !== 'none') {
      panel.setAttribute('data-return', '');
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'start' });
    } else {
      focusNode();
      panel.scrollIntoView({ block: 'nearest' });
    }
  }

  function applyFilters(filters) {
    modal.close();
    state.filters = filters;
    const count = render();
    find('[data-action=filter]').focus();
    announce(`${count} von ${state.items.length} Bausteinen angezeigt.`);
  }

  function open(title, fields, save, submit) {
    modal.innerHTML = dialog(uid, title, fields, submit);
    modal.querySelector('form').onsubmit = event => {
      event.preventDefault();
      save?.(new FormData(event.currentTarget));
    };
    modal.showModal();
  }
  modal.addEventListener('close', () => {
    if (!modal.open) modal.replaceChildren();
  });

  function edit(item) {
    const adding = !item.id;
    open(adding ? 'Baustein hinzufügen' : 'Baustein bearbeiten', editForm(state.items, item), data => {
      const values = Object.fromEntries(data);
      if (values.start && values.end && values.start > values.end) {
        find('[role=alert]').textContent = 'Das Ende muss am oder nach dem Start liegen.';
        find('[name=end]').focus();
        return;
      }
      Object.assign(item, values, { title: values.title.trim(), after: data.getAll('after') });
      if (adding) {
        item.id = 'step-' + state.items.length;
        state.items.push(item);
      }
      if (item.state === 'done') item.checked = item.steps.map(() => true);
      state.selected = item.id;
      if (!matches(state.items, item, state.filters)) state.filters = {};
      modal.close();
      render();
      focusNode();
      announce(`${item.title} ${adding ? 'hinzugefügt' : 'gespeichert'}.`);
    });
  }

  function addStep(item) {
    open('Teilschritt hinzufügen', `<label class="finix-field">Bezeichnung
      <input name="step" required maxlength="100" pattern=".*\\S.*" autofocus>
    </label>`, data => {
      item.steps.push(data.get('step').trim());
      if (item.state === 'done') item.state = 'active';
      if (!matches(state.items, item, state.filters)) state.filters = {};
      modal.close();
      render();
      find('[data-action=step]').focus();
      announce('Teilschritt hinzugefügt.');
    });
  }

  async function note(item) {
    let editor;
    open('Notiz · ' + item.title, '<div class="finix-editor">Editor wird geladen …</div>', () => {
      if (!editor) return;
      item.note = editor.getText();
      item.document = editor.getJSON();
      modal.close();
      renderDetails();
      find('[data-action=note]').focus();
      announce('Notiz gespeichert.');
    });
    const save = find('[type=submit]');
    const host = find('.finix-editor');
    save.disabled = true;
    try {
      editor = await mountNote(host, item);
      if (editor) save.disabled = false;
    } catch {
      host.textContent = 'Der Notizeditor konnte nicht geladen werden. Bitte erneut versuchen.';
    }
  }

  function syncExpansion() {
    const full = root.matches(':fullscreen') || root.hasAttribute('data-expanded');
    const button = find('[data-action=expand]');
    button.title = full ? 'Vollbild beenden' : 'Vollbild';
    button.setAttribute('aria-label', button.title);
    button.innerHTML = icon(full ? 'collapse' : 'expand', 19);
  }
  root.addEventListener('fullscreenchange', syncExpansion);
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !modal.open && root.hasAttribute('data-expanded')) {
      root.removeAttribute('data-expanded');
      syncExpansion();
    }
  });

  async function expand() {
    if (root.matches(':fullscreen')) return document.exitFullscreen();
    if (!root.hasAttribute('data-expanded') && document.fullscreenEnabled) {
      try {
        await root.requestFullscreen();
        return;
      } catch {
        // Embedded previews may disallow the Fullscreen API.
      }
    }
    root.toggleAttribute('data-expanded');
    syncExpansion();
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { action, id, go, person } = button.dataset;
    if (id || go) return choose(id || go);
    if (person) return applyFilters({ owner: person });
    // Safari doesn't focus a button on pointer activation. Give the native
    // dialog a return target before showModal() captures the active element.
    if (['edit', 'add', 'next', 'step', 'filter', 'team', 'theme', 'note'].includes(action)) {
      button.focus({ preventScroll: true });
    }
    switch (action) {
      case 'plan':
      case 'board':
        state.view = action;
        panel.removeAttribute('data-return');
        render();
        announce(button.textContent + ' geöffnet.');
        break;
      case 'back': focusNode(); break;
      case 'expand': expand(); break;
      case 'close': modal.close(); break;
      case 'reset': applyFilters({}); break;
      case 'blockers': applyFilters({ state: 'blocked' }); break;
      case 'team': open('Team und Zuständigkeiten', team(state.items), null, ''); break;
      case 'filter':
        open('Bausteine filtern', filterForm(state.filters), data => applyFilters(Object.fromEntries(data)), 'Anwenden');
        break;
      case 'theme':
        open('Farbschema', themeForm(), data => {
          if (data.get('theme')) root.dataset.theme = data.get('theme');
          else delete root.dataset.theme;
          modal.close();
        }, 'Anwenden');
        find('[name=theme]').value = root.dataset.theme || '';
        break;
      case 'edit': edit(current()); break;
      case 'note': note(current()); break;
      case 'step': addStep(current()); break;
      case 'next':
      case 'add':
        edit({
          title: '', kind: 'task', state: button.dataset.state || 'pending',
          after: action === 'next' ? [state.selected] : [], steps: [], checked: [],
        });
        break;
    }
  });

  root.addEventListener('change', event => {
    if (!event.target.matches('[data-index]')) return;
    const item = current();
    const index = Number(event.target.dataset.index);
    item.checked[index] = event.target.checked;
    if (item.steps.every((_, i) => item.checked[i])) item.state = 'done';
    else if (item.state !== 'blocked') item.state = 'active';
    render();
    if (item === current()) find(`[data-index="${index}"]`).focus({ preventScroll: true });
    else find('[data-action=filter]').focus();
    announce(`${item.title} · ${item.checked.filter(Boolean).length} von ${item.steps.length} erledigt.`);
  });

  render();
  return root;
}
