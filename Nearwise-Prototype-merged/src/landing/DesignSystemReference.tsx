import React from 'react';
import { Lock } from 'lucide-react';
import { ArrowLeft } from 'lucide-react';
import { StatusChip } from './ui';

const COLOR_TOKENS = [
  { name: 'Primary (Forest)', hex: '#244B3D', cls: 'bg-primary' },
  { name: 'Key Action (Deep)', hex: '#19392F', cls: 'bg-primary-action' },
  { name: 'Sage Accent', hex: '#A6B8A0', cls: 'bg-sage' },
  { name: 'Background', hex: '#F8F7F2', cls: 'bg-background border border-outline-strong' },
  { name: 'Card Surface', hex: '#FFFFFF', cls: 'bg-surface border border-outline-strong' },
  { name: 'Primary Text', hex: '#252A27', cls: 'bg-on-surface' },
  { name: 'Secondary Text', hex: '#78837B', cls: 'bg-secondary-text' },
  { name: 'Terracotta (Warn)', hex: '#C98B70', cls: 'bg-terracotta' },
  { name: 'Pale Green (Pos)', hex: '#EAF1EB', cls: 'bg-positive-container border border-outline' },
  { name: 'Error / Destructive', hex: '#BA1A1A', cls: 'bg-error' },
];

export function DesignSystemReference({ onBack }: { onBack: () => void }) {

  return (
    <div className="min-h-screen bg-background text-on-background">
      <header className="bg-surface border-b border-outline sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-label-lg text-on-surface-muted hover:text-on-surface"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Nearwise
          </button>
          <span className="text-title-md text-on-surface">Design system reference</span>
        </div>
      </header>
      <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col gap-8">
      <div>
        <h1 className="text-headline-lg text-on-background">Nearwise Design System Reference</h1>
        <p className="text-body-md text-on-surface-muted mt-1">
          Kochi hyperlocal plumbing &amp; electrical utility · Sunrise Nagar tokens, components, and states.
        </p>
      </div>

      {/* Color Tokens */}
      <section className="flex flex-col gap-3">
        <h2 className="text-headline-md text-on-background">1. Colour tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {COLOR_TOKENS.map((t) => (
            <div
              key={t.hex}
              className="bg-surface border border-outline rounded-md p-3 flex flex-col gap-2"
            >
              <div className={`h-12 rounded ${t.cls}`} />
              <div>
                <p className="text-label-lg text-on-surface">{t.name}</p>
                <p className="text-label-md text-on-surface-muted tabular-nums">{t.hex}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Typography */}
      <section className="flex flex-col gap-3">
        <h2 className="text-headline-md text-on-background">2. Type scale &amp; tabular numerals</h2>
        <div className="bg-surface border border-outline rounded-md divide-y divide-outline">
          <div className="p-4 flex flex-col md:flex-row md:items-baseline gap-3">
            <span className="text-label-md text-on-surface-muted tabular-nums w-40 shrink-0">
              display-md · 36/42
            </span>
            <p className="text-display-md-mobile sm:text-display-md text-on-surface">
              Plumbers and electricians who show up.
            </p>
          </div>
          <div className="p-4 flex flex-col md:flex-row md:items-baseline gap-3">
            <span className="text-label-md text-on-surface-muted tabular-nums w-40 shrink-0">
              headline-lg · 24/32
            </span>
            <p className="text-headline-lg text-on-surface">Sunrise Nagar Commitment Ledger</p>
          </div>
          <div className="p-4 flex flex-col md:flex-row md:items-baseline gap-3">
            <span className="text-label-md text-on-surface-muted tabular-nums w-40 shrink-0">
              title-lg · 18/24
            </span>
            <p className="text-title-lg text-on-surface tabular-nums">
              Locked quote ₹1,850 · Final invoice ₹2,150
            </p>
          </div>
          <div className="p-4 flex flex-col md:flex-row md:items-baseline gap-3">
            <span className="text-label-md text-on-surface-muted tabular-nums w-40 shrink-0">
              body-md · 14/20
            </span>
            <p className="text-body-md text-on-surface">
              Accepted quotes are price-locked and immutable. Additional work requires explicit resident approval before billing.
            </p>
          </div>
        </div>
      </section>

      {/* Buttons */}
      <section className="flex flex-col gap-3">
        <h2 className="text-headline-md text-on-background">3. Buttons</h2>
        <div className="bg-surface border border-outline rounded-md p-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="min-h-[44px] px-4 py-2 rounded bg-primary-action text-on-primary-action text-label-lg"
          >
            Accept quote (₹1,850)
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded bg-primary-action text-on-primary-action text-label-lg"
          >
            <Lock className="w-4 h-4" aria-hidden="true" />
            <span>Approve backup provider</span>
          </button>
          <button
            type="button"
            className="min-h-[44px] px-4 py-2 rounded bg-surface text-primary border border-outline-strong text-label-lg"
          >
            View timeline
          </button>
          <button
            type="button"
            className="min-h-[44px] px-4 py-2 rounded bg-error text-on-error text-label-lg"
          >
            Cancel commitment
          </button>
        </div>
      </section>

      {/* Lifecycle Chips */}
      <section className="flex flex-col gap-3">
        <h2 className="text-headline-md text-on-background">4. Commitment lifecycle states</h2>
        <div className="bg-surface border border-outline rounded-md p-6 flex flex-wrap gap-2">
          {(
            [
              'Enquiry',
              'Quoted',
              'Accepted (price locked)',
              'Scheduled',
              'Arrived',
              'Work started',
              'Additional work requested',
              'Additional work approved',
              'Additional work declined',
              'Completed',
              'Completion confirmed',
              'Closed',
              'Provider cancelled',
              'Backup offered',
              'Backup accepted',
              'Backup unavailable',
              'Verified provider',
              'Backup bench',
              'Limited history',
              'Disputed',
            ] as const
          ).map((status) => (
            <StatusChip key={status} status={status} />
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
