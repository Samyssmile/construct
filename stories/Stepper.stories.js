import { expect, userEvent, within } from 'storybook/test';

export default {
  title: 'Components/Navigation/Stepper',
  parameters: { layout: 'padded' },
  args: { vertical: false },
  render: ({ vertical }) => {
    const nav = document.createElement('nav');
    nav.className = 'ct-stepper' + (vertical ? ' ct-stepper--vertical' : '');
    nav.setAttribute('aria-label', 'Workspace setup');
    const steps = ['Account', 'Workspace', 'Review'];
    nav.innerHTML = `
      <ol class="ct-stepper__list">
        ${steps.map((label, index) => `
          <li class="ct-stepper__item" ${index === 0 ? 'data-state="completed"' : ''}>
            <button type="button" class="ct-stepper__button" ${index === 2 ? 'disabled' : ''}>
              <span class="ct-stepper__marker" aria-hidden="true">${index ? index + 1 : '✓'}</span>
              <span class="ct-stepper__text"><span class="ct-stepper__label">${label}</span></span>
              <span class="ct-stepper__sr">Step ${index + 1} of 3${index === 0 ? ', completed' : ''}</span>
            </button>
          </li>`).join('')}
      </ol>`;
    const items = nav.querySelectorAll('li');
    const activate = (item) => {
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
      item.setAttribute('aria-current', 'step');
    };
    items.forEach((item) => item.querySelector('button').addEventListener('click', () => activate(item)));
    activate(items[1]);
    return nav;
  },
};

export const Horizontal = {
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Workspace setup' });
    const first = within(nav).getByRole('button', { name: /Account.*completed/ });
    expect(within(nav).getByRole('button', { name: /Review/ })).toBeDisabled();
    expect(nav.querySelector('[aria-current="step"]')).toHaveTextContent('Workspace');
    first.focus();
    await userEvent.keyboard('{Enter}');
    expect(first.closest('li')).toHaveAttribute('aria-current', 'step');
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(1);
    await userEvent.click(within(nav).getByRole('button', { name: /Workspace/ }));
  },
};

export const Vertical = { args: { vertical: true } };
