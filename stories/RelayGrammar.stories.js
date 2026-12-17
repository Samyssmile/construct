import { expect, userEvent, waitFor, within } from 'storybook/test';
import { createRelayShowcase } from '../examples/relay/showcase.js';
import { stop } from '../examples/relay/views.js';
import { calendar, project } from '../examples/relay/plan.js';
import '../examples/relay/showcase.css';

export default {
  title: 'Patterns/Relay Grammar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Relay shows handoffs between people and tasks. Select a task to trace its connections. A striped flag marks each milestone. Arrows, pause bars and dotted lines have text equivalents. Edits to the Finix example reset on reload.',
      },
    },
  },
};

export const Showcase = {
  name: 'Relay / Finix',
  render: () => createRelayShowcase(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    expect(canvas.getByRole('heading', { level: 1 })).toHaveTextContent('Website-Relaunch');
    expect(canvasElement.querySelectorAll('.ct-relay-node')).toHaveLength(8);
    expect(canvasElement.querySelectorAll('path[data-from="design"]')).toHaveLength(2);
    expect(canvasElement.querySelectorAll('path[data-to="content"]')).toHaveLength(2);
    expect(canvasElement.querySelectorAll('path[data-linked]')).toHaveLength(3);
    expect(canvasElement.querySelector('path[data-from="design"][data-to="code"]')).toHaveAttribute('data-linked');
    expect(canvasElement.querySelector('path[data-from="approval"]')).toHaveAttribute('data-state', 'blocked');
    await waitFor(() => {
      for (const route of canvasElement.querySelectorAll('.ct-relay-route')) {
        expect(route.getTotalLength()).toBeGreaterThan(0);
      }
    });
  },
};

export const Dark = {
  globals: { theme: 'Dark' },
  render: () => createRelayShowcase(),
};

export const HighContrast = {
  globals: { theme: 'High Contrast' },
  render: () => createRelayShowcase(),
};

export const Board = {
  render: () => createRelayShowcase({ view: 'board' }),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const step = canvas.getByRole('checkbox', { name: 'Mobile Navigation prüfen' });
    await userEvent.click(step);
    const getDesign = () => canvas.getByRole('button', { name: /UI-Design/, pressed: true });
    expect(getDesign()).toHaveAttribute('data-state', 'done');
    expect(canvas.getByText('4 von 8 erledigt')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Netzplan' }));
    expect(getDesign()).toHaveAttribute('data-state', 'done');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Mobile Navigation prüfen' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Board' }));
    expect(getDesign()).toHaveAttribute('data-state', 'active');
    expect(canvasElement.querySelectorAll('.finix-lane .ct-relay-node')).toHaveLength(8);
    canvasElement.ownerDocument.defaultView.scrollTo(0, 0);
  },
};

export const Compact = {
  name: 'Reflow / 320 px',
  render: () => {
    const container = document.createElement('div');
    container.style.cssText = 'width: 320px; max-width: 100%; margin-inline: auto;';
    container.append(createRelayShowcase());
    return container;
  },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector('.ct-relay');
    await waitFor(() => expect(root.querySelector('finix-map')).toHaveAttribute('data-vertical'));
    expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth + 1);
    for (const node of root.querySelectorAll('.ct-relay-node')) {
      expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth + 1);
    }
    const start = root.querySelector('[data-id="kickoff"]').getBoundingClientRect();
    const next = root.querySelector('[data-id="wireframes"]').getBoundingClientRect();
    expect(next.top).toBeGreaterThan(start.bottom);
    const canvas = within(root);
    const card = root.querySelector('[data-id="design"]');
    // Both contacts should sit on the edge, including after transposing the map.
    expect(parseFloat(getComputedStyle(card, '::before').top)).toBeLessThan(0);
    expect(parseFloat(getComputedStyle(card, '::after').bottom)).toBeLessThan(0);
    await userEvent.click(card);
    expect(root.querySelector('.finix-detail')).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Zum Baustein zurück' }));
    expect(card).toHaveFocus();
    card.blur();
    canvasElement.ownerDocument.defaultView.scrollTo(0, 0);
  },
};

export const Blockers = {
  name: 'Keyboard / Follow a dependency',
  render: () => createRelayShowcase(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const content = canvasElement.querySelector('[data-id="content"]');
    content.focus();
    await userEvent.keyboard('{Enter}');
    expect(canvasElement.querySelector('path[data-from="design"][data-to="code"]')).not.toHaveAttribute('data-linked');
    expect(canvasElement.querySelector('path[data-from="design"][data-to="content"]')).toHaveAttribute('data-linked');
    const interrupted = canvasElement.querySelector('path[data-from="approval"]');
    expect(interrupted).toHaveAttribute('data-linked');
    expect(interrupted).toHaveAttribute('data-state', 'blocked');
    const dependency = canvas.getByRole('button', { name: /Textfreigabe · Sam/ });
    dependency.focus();
    await userEvent.keyboard(' ');
    expect(canvas.getByRole('heading', { name: 'Textfreigabe' })).toBeVisible();
    expect(canvas.getByRole('button', { name: /Inhaltspflege · Lea/ })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Bearbeiten' }));
    const dialog = canvas.getByRole('dialog');
    // Neither the stop itself nor a transitive successor can be a prerequisite.
    expect(within(dialog).queryByRole('checkbox', { name: 'Go-live' })).toBeNull();
    expect(within(dialog).getByRole('checkbox', { name: 'Webtexte' })).toBeChecked();
    within(dialog).getByRole('button', { name: 'Abbrechen' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(dialog.open).toBe(false));
    expect(canvas.getByRole('button', { name: 'Bearbeiten' })).toHaveFocus();
    canvasElement.ownerDocument.defaultView.scrollTo(0, 0);
  },
};

export const Filters = {
  name: 'Filters / Restore the map',
  render: () => createRelayShowcase(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: '1 blockiert' }));
    expect(canvasElement.querySelectorAll('.ct-relay-node')).toHaveLength(1);
    expect(canvas.getByRole('heading', { name: 'Textfreigabe' })).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Filter (1)' }));
    const dialog = within(canvas.getByRole('dialog'));
    await userEvent.selectOptions(dialog.getByLabelText('Verantwortlich'), 'Mira');
    await userEvent.click(dialog.getByRole('button', { name: 'Anwenden' }));
    expect(canvas.getByText('Keine passenden Bausteine')).toBeVisible();
    await userEvent.click(canvas.getByRole('button', { name: 'Filter zurücksetzen' }));
    expect(canvasElement.querySelectorAll('.ct-relay-node')).toHaveLength(8);
    expect(canvas.getByRole('button', { name: 'Filter' })).toHaveFocus();
  },
};

export const Handoff = {
  name: 'Editing / Create a successor',
  render: () => createRelayShowcase(),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Nachfolger' }));
    const form = within(canvas.getByRole('dialog'));
    expect(form.getByRole('checkbox', { name: 'UI-Design' })).toBeChecked();
    await userEvent.click(form.getByRole('checkbox', { name: 'Textfreigabe' }));
    await userEvent.type(form.getByLabelText('Titel'), 'Prototyp testen');
    await userEvent.selectOptions(form.getByLabelText('Verantwortlich'), 'Lea');
    const issue = form.getByLabelText('GitHub Issue (optional)');
    await userEvent.type(issue, 'https://example.com');
    expect(issue.validity.patternMismatch).toBe(true);
    await userEvent.clear(issue);
    await userEvent.click(form.getByRole('button', { name: 'Speichern' }));
    expect(canvas.getByRole('heading', { name: 'Prototyp testen' })).toBeVisible();
    const added = canvas.getByRole('button', { name: /Prototyp testen/, pressed: true });
    expect(added).toHaveTextContent('Lea');
    expect(canvasElement.querySelectorAll(`[data-to="${added.dataset.id}"]`)).toHaveLength(2);
    await userEvent.click(canvas.getByRole('button', { name: 'Teilschritt' }));
    await userEvent.type(canvas.getByLabelText('Bezeichnung'), 'Kontrast prüfen');
    await userEvent.click(canvas.getByRole('button', { name: 'Speichern' }));
    expect(canvas.getByRole('checkbox', { name: 'Kontrast prüfen' })).not.toBeChecked();
    canvasElement.ownerDocument.defaultView.scrollTo(0, 0);
  },
};

export const RightToLeft = {
  render: () => {
    const root = createRelayShowcase();
    root.dir = 'rtl';
    return root;
  },
  play: async ({ canvasElement }) => {
    const map = canvasElement.querySelector('finix-map');
    const path = map.querySelector('[data-from="kickoff"]');
    await waitFor(() => {
      const first = path.getPointAtLength(0);
      const last = path.getPointAtLength(path.getTotalLength());
      if (map.hasAttribute('data-vertical')) expect(first.y).toBeLessThan(last.y);
      else expect(first.x).toBeGreaterThan(last.x);
    });
  },
};

export const ThemeMatrix = {
  name: 'Primitives / Four themes',
  render: () => {
    const time = calendar(new Date());
    const items = project(time);
    const matrix = document.createElement('div');
    matrix.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%, 270px),1fr));';
    matrix.innerHTML = `
      ${['light', 'dark', 'high-contrast', 'high-contrast-dark'].map(theme => `
        <section class="ct-relay" data-theme="${theme}" lang="de" style="display:grid;gap:20px;padding:24px">
          <h2 class="ct-relay-title"><span class="ct-relay-mark" aria-hidden="true"></span> ${theme}</h2>
          ${['kickoff', 'design', 'approval', 'code'].map(id =>
            stop(items.find(item => item.id === id), { items, selected: 'design', today: time.today })).join('')}
        </section>`).join('')}`;
    matrix.addEventListener('click', event => {
      const selected = event.target.closest('button');
      if (!selected) return;
      for (const node of matrix.querySelectorAll('button')) {
        node.setAttribute('aria-pressed', String(node.dataset.id === selected.dataset.id));
      }
    });
    return matrix;
  },
};
