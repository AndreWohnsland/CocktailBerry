import type { Decorator, Preview } from '@storybook/react-vite';

// Import global Tailwind + custom styles so Storybook stories have the same styling
// as the main application. Without this, utility classes & the custom .button-* classes
// defined via @apply in src/index.css will not be present.
import '../src/index.css';
// Initialize i18n translations for Storybook
import '../src/i18n';
// Apply background/text color overrides for Storybook Docs pages so they
// use the same Tailwind-driven CSS variables as the app.
import './docs.css';

const themes = ['default', 'berry', 'bavaria', 'alien', 'purple', 'tropical'];
const modes = ['dark', 'light'];

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// Same contract as ConfigProvider: the theme is a class, the mode a data-mode attribute, both on html and body.
const withTheme: Decorator = (Story, context) => {
  const { theme, mode } = context.globals;
  for (const element of [document.documentElement, document.body]) {
    element.classList.remove(...themes);
    element.classList.add(theme);
    element.dataset.mode = mode;
  }
  return Story();
};

const viewport = (name: string, width: number, height: number, type: 'mobile' | 'tablet' | 'desktop') => ({
  name: `${name} (${width} × ${height})`,
  styles: { width: `${width}px`, height: `${height}px` },
  type,
});

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo',
    },

    viewport: {
      options: {
        phone: viewport('Phone', 390, 844, 'mobile'),
        phoneLandscape: viewport('Phone landscape', 844, 390, 'mobile'),
        tablet: viewport('Tablet', 1024, 768, 'tablet'),
        tabletPortrait: viewport('Tablet portrait', 768, 1024, 'tablet'),
        desktop: viewport('Desktop', 1440, 900, 'desktop'),
      },
    },
  },
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Global theme for components',
      toolbar: {
        icon: 'paintbrush',
        items: themes.map((theme) => ({ value: theme, title: capitalize(theme) })),
        showName: true,
        dynamicTitle: true,
      },
    },
    mode: {
      name: 'Mode',
      description: 'Light or dark mode',
      toolbar: {
        icon: 'mirror',
        items: modes.map((mode) => ({ value: mode, title: capitalize(mode) })),
        showName: true,
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'default', mode: 'dark' },

  decorators: [withTheme],
};

export default preview;
