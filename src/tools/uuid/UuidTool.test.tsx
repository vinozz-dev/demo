import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { UuidTool } from './UuidTool';

describe('UuidTool', () => {
  it('renders an initial batch of 5 UUIDs and updates batch count', async () => {
    const user = userEvent.setup();
    render(<UuidTool />);

    const list = screen.getByRole('list', { name: 'Generated UUID list' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(5);

    await user.click(screen.getByRole('button', { name: '10' }));
    expect(within(list).getAllByRole('listitem')).toHaveLength(10);
  });

  it('applies uppercase, no-hyphens, and braces formatting options', async () => {
    const user = userEvent.setup();
    render(<UuidTool />);

    await user.click(screen.getByRole('button', { name: '1' }));
    await user.click(screen.getByLabelText('Uppercase'));
    await user.click(screen.getByLabelText('Hyphens'));
    await user.click(screen.getByLabelText('Braces'));

    const code = screen.getByRole('list', { name: 'Generated UUID list' }).querySelector('code');
    expect(code?.textContent).toMatch(/^\{[0-9A-F]{32}\}$/);
  });

  it('shows empty state after clearing and recovers on regenerate', async () => {
    const user = userEvent.setup();
    render(<UuidTool />);

    await user.click(screen.getByRole('button', { name: /Clear/i }));
    expect(screen.getByText('No UUIDs generated')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Generate 5 UUIDs/i }));
    expect(
      within(screen.getByRole('list', { name: 'Generated UUID list' })).getAllByRole('listitem'),
    ).toHaveLength(5);
  });
});
