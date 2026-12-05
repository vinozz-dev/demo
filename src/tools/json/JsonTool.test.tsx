import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { JsonTool } from './JsonTool';

describe('JsonTool', () => {
  it('displays validation status and formatted output for valid JSON', () => {
    render(<JsonTool />);
    expect(screen.getByText('Valid JSON')).toBeInTheDocument();
    expect(screen.getByLabelText('Processed JSON output')).toHaveTextContent('"devflow-api"');
  });

  it('switches to minified output and shows size reduction badge', async () => {
    const user = userEvent.setup();
    render(<JsonTool />);

    await user.click(screen.getByRole('button', { name: 'Minified View' }));
    const output = screen.getByLabelText('Processed JSON output');
    expect(output.textContent).not.toContain('\n');
    expect(screen.getByText(/-\d+% size/)).toBeInTheDocument();
  });

  it('shows clear syntax error alert for invalid JSON and recovers on clear', async () => {
    const user = userEvent.setup();
    render(<JsonTool />);

    const textarea = screen.getByLabelText('JSON Input');
    await user.clear(textarea);
    await user.click(textarea);
    await user.paste('{"invalid":}');

    expect(screen.getByText('Invalid JSON')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/Syntax error/i);

    await user.click(screen.getByRole('button', { name: /Clear/i }));
    expect(screen.getByText('No JSON input yet')).toBeInTheDocument();
  });

  it('formats and sorts keys when enabled', async () => {
    const user = userEvent.setup();
    render(<JsonTool />);

    const textarea = screen.getByLabelText('JSON Input');
    await user.clear(textarea);
    await user.click(screen.getByLabelText('Sort keys A–Z'));
    await user.click(textarea);
    await user.paste('{"z": 1, "a": 2}');
    await user.click(screen.getByRole('button', { name: /Format Input/i }));

    expect((textarea as HTMLTextAreaElement).value.indexOf('"a"')).toBeLessThan(
      (textarea as HTMLTextAreaElement).value.indexOf('"z"'),
    );
  });
});
