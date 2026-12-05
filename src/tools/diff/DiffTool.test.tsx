import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { DiffTool } from './DiffTool';

describe('DiffTool', () => {
  it('renders comparison statistics and supports unified/split switching', async () => {
    const user = userEvent.setup();
    render(<DiffTool />);

    expect(screen.getByLabelText('Split diff output')).toBeInTheDocument();
    expect(screen.getByText(/\+\d+ additions/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Unified View' }));
    expect(screen.getByLabelText('Unified diff output')).toBeInTheDocument();
  });

  it('detects identical inputs when Ignore case is toggled and clears cleanly', async () => {
    const user = userEvent.setup();
    render(<DiffTool />);

    const orig = screen.getByLabelText('Original Text');
    const mod = screen.getByLabelText('Modified Text');
    await user.clear(orig);
    await user.clear(mod);
    await user.type(orig, 'DevFlow');
    await user.type(mod, 'devflow');

    expect(screen.getByText('+1 additions')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Ignore case'));
    expect(screen.getByText('Identical — no differences')).toBeInTheDocument();

    await user.click(screen.getByLabelText('Changes only'));
    expect(
      screen.getByText(/Both inputs match under your current comparison options/i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Swap/i }));
    expect(orig).toHaveValue('devflow');

    await user.click(screen.getByRole('button', { name: /Clear All/i }));
    expect(screen.getByText('Nothing to compare yet')).toBeInTheDocument();
  });
});
