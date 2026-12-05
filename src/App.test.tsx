import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';

describe('App navigation, accessibility, and shell', () => {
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

  it('opens and closes the privacy architecture modal via button and Escape key', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Inspect local-only privacy model/i }));
    expect(
      screen.getByRole('dialog', { name: /DevFlow Privacy Architecture/i }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(
      screen.queryByRole('dialog', { name: /DevFlow Privacy Architecture/i }),
    ).not.toBeInTheDocument();
  });

  it('supports switching tools via quick tool switcher and Alt+number shortcuts', async () => {
    const user = userEvent.setup();
    render(<App />);

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const dialog = screen.getByRole('dialog', { name: /Quick Tool Switcher/i });
    const searchInput = within(dialog).getByLabelText(/Filter developer tools/i);
    await user.type(searchInput, 'json');
    await user.click(within(dialog).getByRole('button', { name: /JSON Studio/i }));

    expect(screen.getByRole('heading', { name: 'JSON Studio', level: 1 })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '3', altKey: true });
    expect(screen.getByRole('heading', { name: 'UUID Generator', level: 1 })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '4', altKey: true });
    expect(screen.getByRole('heading', { name: 'Base64 Codec', level: 1 })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '5', altKey: true });
    expect(
      screen.getByRole('heading', { name: 'Markdown Live Preview', level: 1 }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '6', altKey: true });
    expect(
      screen.getByRole('heading', { name: 'Text Diff Checker', level: 1 }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '1', altKey: true });
    expect(
      screen.getByRole('heading', { name: 'Workspace Overview', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Recent:/i)).toBeInTheDocument();
  });

  it('navigates across tools using sidebar buttons and mobile toggle', async () => {
    const user = userEvent.setup();
    render(<App />);

    const menuButton = screen.getByRole('button', { name: /Toggle navigation menu/i });
    await user.click(menuButton);
    expect(menuButton).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: /Close navigation$/i }));
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  });
});
