import { expect, userEvent, within } from 'storybook/test';

export default {
  title: 'Components/Navigation/Bottom Navigation',
  parameters: { layout: 'padded' },
  render: () => {
    const nav = document.createElement('nav');
    nav.className = 'ct-bottom-nav';
    nav.setAttribute('aria-label', 'Workspace');
    const destinations = [
      ['Projects', 'M3 5h7l2 3h9v12H3z'],
      ['Tasks', 'M4 12l5 5L20 6'],
      ['Calendar', 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16'],
    ];
    nav.innerHTML = `
      <ul class="ct-bottom-nav__list">
        ${destinations.map(([label, path], index) => `
          <li>
            <a class="ct-bottom-nav__link" href="#${label.toLowerCase()}" ${index === 1 ? 'aria-current="page"' : ''}>
              <svg class="ct-bottom-nav__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none"
                   stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">
                <path d="${path}"/>
              </svg>
              <span class="ct-bottom-nav__label">${label}</span>
            </a>
          </li>`).join('')}
      </ul>`;
    nav.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (!link) return;
      event.preventDefault();
      nav.querySelector('[aria-current]').removeAttribute('aria-current');
      link.setAttribute('aria-current', 'page');
    });
    return nav;
  },
};

export const Destinations = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const tasks = canvas.getByRole('link', { name: 'Tasks', current: 'page' });
    const calendar = canvas.getByRole('link', { name: 'Calendar' });
    tasks.focus();
    await userEvent.tab();
    expect(calendar).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(calendar).toHaveAttribute('aria-current', 'page');
    expect(tasks).not.toHaveAttribute('aria-current');
    await userEvent.click(tasks);
  },
};
