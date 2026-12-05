import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MarkdownTool } from './MarkdownTool';

describe('MarkdownTool', () => {
  it('renders initial README template and updates live preview on edit', async () => {
    const user = userEvent.setup();
    render(<MarkdownTool />);

    expect(
      screen.getByLabelText('Rendered Markdown preview').querySelector('h1'),
    ).toHaveTextContent('DevFlow Toolkit');

    const editor = screen.getByLabelText('Markdown Source');
    await user.clear(editor);
    await user.click(editor);
    await user.paste('# Custom Live Heading');

    expect(
      screen.getByLabelText('Rendered Markdown preview').querySelector('h1'),
    ).toHaveTextContent('Custom Live Heading');
  });

  it('switches examples, inserts snippets, clears, and toggles layout modes', async () => {
    const user = userEvent.setup();
    render(<MarkdownTool />);

    await user.selectOptions(screen.getByLabelText('Example:'), 'changelog');
    expect(screen.getByLabelText('Rendered Markdown preview')).toHaveTextContent(
      'Release Notes',
    );

    await user.click(screen.getByRole('button', { name: /Clear/i }));
    expect(screen.getByText('Nothing to preview yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Insert Bold' }));
    expect(screen.getByLabelText('Markdown Source')).toHaveValue('**bold text**');

    await user.click(screen.getByRole('button', { name: 'Preview' }));
    expect(screen.queryByLabelText('Markdown Source')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Rendered Markdown preview')).toBeInTheDocument();
  });
});
