import { useEffect } from 'react';
import { Lock, ServerOff, ShieldCheck, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyModal({ open, onClose }: PrivacyModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="modal-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
      >
        <div className="modal-header">
          <h2 id="privacy-modal-title" className="modal-title">
            <ShieldCheck size={18} style={{ color: 'var(--success-text)' }} aria-hidden="true" />
            <span>DevFlow Privacy Architecture</span>
          </h2>
          <Button
            variant="ghost"
            size="sm"
            iconOnly
            aria-label="Close privacy dialog"
            onClick={onClose}
          >
            <X size={16} aria-hidden="true" />
          </Button>
        </div>

        <div className="modal-body">
          <div className="info-tile">
            <h3 className="info-tile-title">
              <ServerOff size={15} style={{ color: 'var(--accent-cyan)' }} aria-hidden="true" />
              <span>Zero Network Data Transmission</span>
            </h3>
            <p className="info-tile-body">
              JSON payloads, UUIDs, Base64 text, Markdown drafts, and diff comparisons are
              computed synchronously in browser JavaScript memory. No backend APIs or analytics
              beacons exist.
            </p>
          </div>

          <div className="info-tile">
            <h3 className="info-tile-title">
              <Lock size={15} style={{ color: 'var(--accent-primary-hover)' }} aria-hidden="true" />
              <span>Minimal Local Storage &amp; Sanitized Output</span>
            </h3>
            <p className="info-tile-body">
              Only your theme preference (<code>devflow:theme</code>) is saved in{' '}
              <code>localStorage</code>. User inputs are never logged, persisted remotely, or
              executed as raw scripts.
            </p>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button variant="primary" onClick={onClose}>
              Got it
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
