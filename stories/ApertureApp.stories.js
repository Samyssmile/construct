import { expect } from 'storybook/test';

export default {
  title: 'Patterns/Aperture App',
  parameters: { layout: 'padded' },
};

const field = (label, value) => `
  <label style="display:grid;gap:var(--space-2);background:var(--color-bg-surface);
                color:var(--color-text-primary);padding:var(--space-5)">
    ${label}
    <input class="ct-input" value="${value}">
  </label>`;

export const NestedThemes = {
  render: () => `
    <div data-grammar="aperture" style="max-width:32rem;font-family:var(--font-family-body)">
      ${field('Workspace', 'Studio North')}
      <div data-theme="dark">${field('Project', 'Release calendar')}</div>
      <div data-theme="high-contrast">${field('Owner', 'Alex Morgan')}</div>
    </div>`,
  play: async ({ canvasElement }) => {
    for (const input of canvasElement.querySelectorAll('input')) {
      const style = getComputedStyle(input);
      const token = (name) => style.getPropertyValue(name).trim();
      expect(token('--ct-control-radius')).toBe('4px');
      expect(token('--ct-control-bg')).toBe(token('--color-aperture-elevated'));
      expect(token('--component-button-background')).toBe(token('--color-aperture-accent'));
    }
  },
};
