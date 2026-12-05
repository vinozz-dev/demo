import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Base64Tool } from './Base64Tool';

describe('Base64Tool', () => {
  it('encodes text to Base64 and swaps cleanly into decode mode', async () => {
    const user = userEvent.setup();
    render(<Base64Tool />);

    const textarea = screen.getByLabelText('Plain Text Input');
    await user.clear(textarea);
    await user.type(textarea, 'DevFlow');

    const output = screen.getByLabelText('Base64 conversion output');
    expect(output).toHaveTextContent('RGV2Rmxvdw==');

    await user.click(screen.getByRole('button', { name: /Swap/i }));
    expect(screen.getByLabelText('Base64 Input')).toHaveValue('RGV2Rmxvdw==');
    expect(screen.getByLabelText('Base64 conversion output')).toHaveTextContent('DevFlow');
  });

  it('renders graceful validation alert on malformed Base64 decode input', async () => {
    const user = userEvent.setup();
    render(<Base64Tool />);

    await user.click(screen.getByRole('button', { name: /Decode \(Base64 → Text\)/i }));
    const textarea = screen.getByLabelText('Base64 Input');
    await user.clear(textarea);
    await user.type(textarea, '%%%invalid%%%');

    expect(screen.getByRole('alert')).toHaveTextContent(/Invalid Base64 input/i);
  });
});
