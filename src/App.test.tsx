import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App foundation shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the workspace overview dashboard and navigation items', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /Workspace Overview/i })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Everyday dev utilities, zero cloud leakage/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /JSON Formatter/i })).toBeInTheDocument();
  });

  it('toggles between dark and light themes', async () => {
    const user = userEvent.setup();
    render(<App />);

    const themeButton = screen.getByRole('button', { name: /Switch to light theme/i });
    await user.click(themeButton);

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(screen.getByRole('button', { name: /Switch to dark theme/i })).toBeInTheDocument();
  });

  it('opens and closes the privacy architecture modal', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Inspect local-only privacy model/i }));
    expect(
      screen.getByRole('dialog', { name: /DevFlow Privacy Architecture/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Got it/i }));
    expect(
      screen.queryByRole('dialog', { name: /DevFlow Privacy Architecture/i }),
    ).not.toBeInTheDocument();
  });

  it('supports switching tools via quick tool switcher', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Open quick tool switcher/i }));
    const dialog = screen.getByRole('dialog', { name: /Quick Tool Switcher/i });
    const searchInput = within(dialog).getByLabelText(/Filter developer tools/i);
    await user.type(searchInput, 'json');
    await user.click(within(dialog).getByRole('button', { name: /JSON Studio/i }));

    expect(screen.getByRole('heading', { name: 'JSON Studio', level: 1 })).toBeInTheDocument();
  });
});
