import React from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { CommitmentStatus } from './types';

export function StatusChip({
  status,
  className = '',
}: {
  status: CommitmentStatus | 'Verified' | 'Verified provider' | 'Backup bench' | 'Limited history' | 'Not accepted' | 'Full coverage' | 'No backup' | 'Needs provider' | 'Live ledger';
  className?: string;
}) {
  const base =
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-label-sm font-semibold whitespace-nowrap shrink-0';

  if (status === 'Closed') {
    return <span className={`${base} bg-primary text-on-primary ${className}`}>{status}</span>;
  }

  if (status === 'Accepted (price locked)') {
    return (
      <span className={`${base} bg-positive-container text-on-positive-container ${className}`}>
        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (status === 'Verified' || status === 'Verified provider') {
    return (
      <span className={`${base} bg-positive-container text-on-positive-container ${className}`}>
        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
        <span>{status}</span>
      </span>
    );
  }

  if (
    status === 'Scheduled' ||
    status === 'Arrived' ||
    status === 'Work started' ||
    status === 'Additional work approved' ||
    status === 'Completed' ||
    status === 'Completion confirmed' ||
    status === 'Backup accepted' ||
    status === 'Full coverage' ||
    status === 'Live ledger'
  ) {
    return (
      <span className={`${base} bg-positive-container text-on-positive-container ${className}`}>
        {status}
      </span>
    );
  }

  if (status === 'Provider cancelled' || status === 'Needs provider') {
    return (
      <span
        className={`${base} bg-warning-container text-on-warning-container border border-terracotta ${className}`}
      >
        {status}
      </span>
    );
  }

  if (
    status === 'Additional work requested' ||
    status === 'Backup offered' ||
    status === 'No backup' ||
    status === 'Limited history'
  ) {
    return (
      <span className={`${base} bg-warning-container text-on-warning-container ${className}`}>
        {status}
      </span>
    );
  }

  if (status === 'No-show' || status === 'Disputed' || status === 'Backup unavailable') {
    return (
      <span className={`${base} bg-error-container text-on-error-container ${className}`}>
        {status}
      </span>
    );
  }

  return (
    <span
      className={`${base} bg-surface-subtle text-on-surface-muted border border-outline ${className}`}
    >
      {status}
    </span>
  );
}

export function ConfirmDialog({
  open,
  title,
  subtitle,
  body,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  destructive = false,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  body: React.ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  destructive?: boolean;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-background/40 p-4"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className="w-full max-w-lg bg-surface border border-outline-strong rounded-md p-6 shadow-[0_4px_16px_rgba(25,57,47,0.12)]"
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h3 id="dialog-title" className="text-title-lg text-on-surface">
              {title}
            </h3>
            {subtitle && <p className="text-body-sm text-on-surface-muted mt-1">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded text-on-surface-muted hover:bg-surface-subtle transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-surface-subtle rounded p-4 mb-6 text-body-md text-on-surface tabular-nums">
          {body}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded bg-surface text-primary border border-outline-strong hover:bg-surface-subtle transition-colors text-label-lg whitespace-nowrap shrink-0"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded transition-colors text-label-lg whitespace-nowrap shrink-0 ${
              destructive
                ? 'bg-error text-on-error hover:opacity-90'
                : 'bg-primary-action text-on-primary-action hover:bg-primary'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastBanner({
  message,
  onClose,
}: {
  message: string | null;
  onClose: () => void;
}) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40 max-w-md bg-primary-action text-on-primary-action px-4 py-3 rounded-md shadow-[0_4px_16px_rgba(25,57,47,0.18)] flex items-center justify-between gap-4"
    >
      <span className="text-body-sm font-medium">{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="text-on-primary-action/80 hover:text-on-primary-action p-1 rounded"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
