import { Check, Copy } from 'lucide-react';
import { useClipboard } from '../../hooks/useClipboard';
import { Button, type ButtonSize, type ButtonVariant } from './Button';

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  ariaLabel?: string;
}

export function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  variant = 'default',
  size = 'sm',
  disabled = false,
  ariaLabel,
}: CopyButtonProps) {
  const { copied, copy } = useClipboard();

  return (
    <Button
      variant={variant}
      size={size}
      disabled={disabled || !value}
      onClick={() => void copy(value)}
      aria-label={ariaLabel ?? (copied ? copiedLabel : label)}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      <span>{copied ? copiedLabel : label}</span>
    </Button>
  );
}
