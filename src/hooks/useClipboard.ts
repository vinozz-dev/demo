import { useCallback, useEffect, useRef, useState } from 'react';

export interface ClipboardState {
  copied: boolean;
  error: string | null;
  copy: (value: string) => Promise<boolean>;
  reset: () => void;
}

function fallbackCopyText(value: string): boolean {
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  let success = false;
  try {
    success = document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
  return success;
}

export function useClipboard(resetDelayMs = 1800): ClipboardState {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const reset = useCallback(() => {
    clearTimer();
    setCopied(false);
    setError(null);
  }, [clearTimer]);

  const copy = useCallback(
    async (value: string): Promise<boolean> => {
      if (!value) {
        return false;
      }

      clearTimer();
      setError(null);

      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(value);
        } else if (!fallbackCopyText(value)) {
          throw new Error('Clipboard access is unavailable.');
        }

        setCopied(true);
        timerRef.current = window.setTimeout(() => {
          setCopied(false);
          timerRef.current = null;
        }, resetDelayMs);
        return true;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to copy text to clipboard.';
        setCopied(false);
        setError(message);
        return false;
      }
    },
    [clearTimer, resetDelayMs],
  );

  return { copied, error, copy, reset };
}
