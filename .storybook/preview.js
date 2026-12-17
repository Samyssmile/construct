import '../fonts.css';
import '../foundations.css';
import '../components/index.css';
import './docs.css';
import { withThemeByDataAttribute } from '@storybook/addon-themes';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';

export const parameters = {
  layout: 'centered',

  options: {
    storySort: {
      order: [
        'Get Started',
        ['Introduction', 'Installation'],
        'Foundations',
        [
          'Design Principles',
          'Design Tokens',
          'Typography',
          'Theming',
          'Iconography',
          'Accessibility'
        ],
        'Components',
        [
          'Actions',
          'Forms',
          'Data Display',
          'Navigation',
          'Feedback',
          'Overlays',
          'Layout',
          'Accessibility'
        ],
        'Patterns',
        '*'
      ]
    }
  },

  backgrounds: {
    options: {
      canvas: { name: 'canvas', value: 'var(--color-bg-canvas)' },
      surface: { name: 'surface', value: 'var(--color-bg-surface)' },
      muted: { name: 'muted', value: 'var(--color-bg-muted)' }
    }
  },

  viewport: {
    options: {
      ...MINIMAL_VIEWPORTS,
      xs: {
        name: 'Breakpoint xs (360px)',
        styles: { width: '360px', height: '800px' },
        type: 'mobile',
      },
      sm: {
        name: 'Breakpoint sm (600px)',
        styles: { width: '600px', height: '900px' },
        type: 'mobile',
      },
    },
  },

  a11y: {
    // 'todo' - show a11y violations in the test UI only
    // 'error' - fail CI on a11y violations
    // 'off' - skip a11y checks entirely
    test: 'error'
  }
};

export const initialGlobals = {
  backgrounds: {
    value: 'canvas'
  }
};
export const tags = ['autodocs'];

export const decorators = [
  withThemeByDataAttribute({
    themes: {
      Light: 'light',
      Dark: 'dark',
      'High Contrast': 'high-contrast',
      'High Contrast Dark': 'high-contrast-dark'
    },
    defaultTheme: 'Light',
    attributeName: 'data-theme'
  })
];
