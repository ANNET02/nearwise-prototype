import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { BackupState, NearwiseState, OperationsRoute } from '../../types';
import {
  LocalityMapView,
  ProviderAvatar,
  StatusBadge,
  formatINR,
  formatPct,
} from '../shared/ui';

export function OperationsViews({
  state,
  route,
  onNavigate,
  onOpenApplication,
  actions,
}: {
  state: NearwiseState;
  route: OperationsRoute;
  onNavigate: (r: OperationsRoute) => void;
  onOpenApplication?: () => void;
  actions: {
    updateVerificationQueueItem: (
      itemId: string,
      status: 'Confirmed' | 'More info requested',
    ) => void;
    toggleProviderSuspension: (providerId: string) => void;
    setBackupPreviewState: (s: BackupState) => void;
    resolveDispute: (disputeId: string, resolutionNote: string) => void;
  };
}) {
  const [showUnderserved, setShowUnderserved] = useState(true);
  const [selectedLane, setSelectedLane] = useState('Lane 5');
  const [auditFilter, setAuditFilter] = useState<'all' | 'resident' | 'provider' | 'operations'>(
    'all',
  );

  const pendingVerifications = state.verificationQueue.filter((v) => v.status === 'Pending');
  const underservedLanes = state.laneCoverage.filter((l) => l.isUnderserved);
  const openDisputes = state.disputes.filter((d) => d.status !== 'Resolved');

  const filteredAudit = state.auditLog.filter(
    (entry) => auditFilter === 'all' || entry.role === auditFilter,
  );

  return (
    <div className="flex flex-col gap-6">
      {/* 1. OVERVIEW */}
      {route === 'overview' && (
        <>
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Operations overview
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Kochi Operations · Sunrise Nagar (Lanes 3–6) · Sun 20 Dec, 15:45
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Verified network</p>
              <p className="text-[22px] font-bold text-on-surface tabular-nums mt-1">16 pros</p>
              <p className="text-[12px] text-on-surface-muted tabular-nums mt-0.5">
                {state.providers.filter((p) => p.verification === 'Verified').length} highlighted in Lanes 3–5
              </p>
            </div>
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Pending checks</p>
              <p className="text-[22px] font-bold text-on-surface tabular-nums mt-1">
                {pendingVerifications.length}
              </p>
              <p className="text-[12px] text-on-surface-muted mt-0.5">Lane expansion &amp; onboarding</p>
            </div>
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Underserved lanes</p>
              <p className="text-[22px] font-bold text-on-warning-container tabular-nums mt-1">
                {underservedLanes.length}
              </p>
              <p className="text-[12px] text-on-surface-muted mt-0.5">
                {underservedLanes.map((l) => l.lane).join(', ') || 'None'}
              </p>
            </div>
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Open disputes</p>
              <p className="text-[22px] font-bold text-on-surface tabular-nums mt-1">
                {openDisputes.length}
              </p>
              <p className="text-[12px] text-on-surface-muted mt-0.5">Active escalations</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold text-on-surface">Attention queue</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('backups')}
                  className="text-[13px] font-semibold text-primary hover:underline"
                >
                  Open backups
                </button>
              </div>

              {state.backupOffer.state === 'awaiting' && (
                <div className="p-4 rounded-[8px] bg-warning-container border border-terracotta flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-on-warning-container shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[14px] font-semibold text-on-warning-container tabular-nums">
                        NW-1043 · Late cancellation (23h notice)
                      </p>
                      <p className="text-[13px] text-on-warning-container mt-0.5">
                        Binu T. cancelled. Backup offer from Anil S. (₹1,600) awaits resident
                        approval.
                      </p>
                    </div>
                  </div>
                  <StatusBadge tone="warning">Awaiting</StatusBadge>
                </div>
              )}

              {pendingVerifications.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-[8px] bg-surface-subtle border border-outline flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[14px] font-semibold text-on-surface">
                      {item.providerName} · {item.requestType} ({item.laneRequested})
                    </p>
                    <p className="text-[12px] text-on-surface-muted mt-0.5">{item.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('provider-verification')}
                    className="min-h-[36px] px-3 rounded-[6px] bg-primary text-on-primary text-[12px] font-semibold whitespace-nowrap"
                  >
                    Review
                  </button>
                </div>
              ))}
            </section>

            <section className="lg:col-span-5 bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold text-on-surface">Recent ledger events</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('audit-history')}
                  className="text-[13px] font-semibold text-primary hover:underline"
                >
                  Full audit
                </button>
              </div>
              <ol className="divide-y divide-outline">
                {state.auditLog.slice(0, 5).map((entry) => (
                  <li key={entry.id} className="py-2.5 first:pt-0 last:pb-0">
                    <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                      {entry.timestamp} · {entry.entityId}
                    </p>
                    <p className="text-[13px] font-semibold text-on-surface mt-0.5">
                      {entry.action}
                    </p>
                    <p className="text-[12px] text-on-surface-muted">{entry.details}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </>
      )}

      {/* 2. PROVIDER VERIFICATION */}
      {route === 'provider-verification' && (
        <div className="flex flex-col gap-4 max-w-3xl">
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Provider verification
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Confirm trade credentials and lane expansion requests
            </p>
          </div>
          {state.verificationQueue.map((item) => (
            <article
              key={item.id}
              className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                    {item.id} · Submitted {item.submittedAt}
                  </p>
                  <h2 className="text-[18px] font-semibold text-on-surface mt-0.5">
                    {item.providerName} — {item.requestType} ({item.laneRequested})
                  </h2>
                  <p className="text-[13px] text-on-surface-muted mt-1">{item.note}</p>
                </div>
                <StatusBadge
                  tone={
                    item.status === 'Confirmed'
                      ? 'positive'
                      : item.status === 'More info requested'
                        ? 'warning'
                        : 'neutral'
                  }
                >
                  {item.status}
                </StatusBadge>
              </div>
              {item.status === 'Pending' && (
                <div className="flex flex-wrap gap-2">
                  {item.providerId === 'mohan-v' && onOpenApplication && (
                    <button
                      type="button"
                      onClick={onOpenApplication}
                      className="min-h-[42px] px-4 rounded-[8px] bg-surface border border-outline-strong text-[13px] font-semibold text-primary hover:bg-surface-subtle"
                    >
                      View application
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => actions.updateVerificationQueueItem(item.id, 'Confirmed')}
                    className="min-h-[42px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[13px] font-semibold hover:bg-primary"
                  >
                    Confirm {item.laneRequested}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      actions.updateVerificationQueueItem(item.id, 'More info requested')
                    }
                    className="min-h-[42px] px-4 rounded-[8px] bg-surface border border-outline-strong text-[13px] font-semibold text-on-surface hover:bg-surface-subtle"
                  >
                    Request more info
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* 3. PROVIDER MANAGEMENT */}
      {route === 'provider-management' && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
            Provider management
          </h1>
          <div className="bg-surface border border-outline rounded-[12px] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
              <thead>
                <tr className="border-b border-outline bg-surface-subtle text-[12px] font-semibold text-on-surface-muted">
                  <th className="py-3 px-4">Provider</th>
                  <th className="py-3 px-4">Trade</th>
                  <th className="py-3 px-4">Lanes</th>
                  <th className="py-3 px-4 text-right">Show-up (90d)</th>
                  <th className="py-3 px-4 text-right">Price acc.</th>
                  <th className="py-3 px-4 text-right">Cancels</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-[13px]">
                {state.providers.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        <ProviderAvatar provider={p} size="sm" />
                        <span className="font-semibold text-on-surface whitespace-nowrap">
                          {p.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-on-surface-muted">{p.trade}</td>
                    <td className="py-3 px-4 text-on-surface-muted">{p.lanes.join(', ')}</td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {p.arrived90d}/{p.scheduled90d} ({formatPct(p.arrived90d, p.scheduled90d)})
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {p.priceAccurateNum}/{p.priceAccurateDenom}
                    </td>
                    <td className="py-3 px-4 text-right tabular-nums">
                      {p.cancellations90d} ({p.lateCancellations90d} late)
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        tone={
                          p.verification === 'Verified'
                            ? 'positive'
                            : p.verification === 'Suspended'
                              ? 'error'
                              : 'neutral'
                        }
                      >
                        {p.verification}
                      </StatusBadge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => actions.toggleProviderSuspension(p.id)}
                        className="min-h-[34px] px-3 rounded-[6px] border border-outline-strong text-[12px] font-semibold hover:bg-surface-subtle whitespace-nowrap"
                      >
                        {p.verification === 'Suspended' ? 'Reinstate' : 'Suspend'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. LOCALITIES AND LANES */}
      {route === 'localities-lanes' && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
            Localities and lanes
          </h1>
          <LocalityMapView
            lanes={state.laneCoverage}
            showUnderserved={showUnderserved}
            onToggleUnderserved={() => setShowUnderserved((v) => !v)}
            selectedLane={selectedLane}
            onSelectLane={setSelectedLane}
          />
        </div>
      )}

      {/* 5. COMMITMENT MONITORING */}
      {route === 'commitment-monitoring' && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
            Commitment monitoring
          </h1>
          <div className="bg-surface border border-outline rounded-[12px] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-outline bg-surface-subtle text-[12px] font-semibold text-on-surface-muted">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Work</th>
                  <th className="py-3 px-4">Provider</th>
                  <th className="py-3 px-4">Resident</th>
                  <th className="py-3 px-4">Slot</th>
                  <th className="py-3 px-4 text-right">Locked</th>
                  <th className="py-3 px-4 text-right">Final</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-[13px] tabular-nums">
                {state.commitments.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4 font-semibold text-on-surface">{c.id}</td>
                    <td className="py-3 px-4">{c.title}</td>
                    <td className="py-3 px-4">{c.providerName}</td>
                    <td className="py-3 px-4 text-on-surface-muted">
                      {c.residentName} · {c.lane}
                    </td>
                    <td className="py-3 px-4 text-on-surface-muted">{c.slotWindow}</td>
                    <td className="py-3 px-4 text-right">{formatINR(c.lockedAmount)}</td>
                    <td className="py-3 px-4 text-right font-semibold">
                      {c.finalAmount > 0 ? formatINR(c.finalAmount) : '—'}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge
                        tone={
                          c.status === 'Closed'
                            ? 'primary'
                            : c.status === 'Provider cancelled'
                              ? 'warning'
                              : 'positive'
                        }
                      >
                        {c.status}
                      </StatusBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. BACKUPS */}
      {route === 'backups' && (
        <div className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
            Backup dispatch
          </h1>
          <article className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                  {state.backupOffer.id} · Original {state.backupOffer.originalCommitmentId}
                </p>
                <h2 className="text-[18px] font-semibold text-on-surface mt-0.5">
                  {state.backupOffer.providerName} ({state.backupOffer.responseMinutes} min response)
                </h2>
                <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
                  Original {formatINR(state.backupOffer.originalAmount)} → Offer{' '}
                  {formatINR(state.backupOffer.quotedAmount)} · {state.backupOffer.proposedSlot}
                </p>
              </div>
              <StatusBadge
                tone={
                  state.backupOffer.state === 'approved'
                    ? 'positive'
                    : state.backupOffer.state === 'awaiting'
                      ? 'warning'
                      : 'neutral'
                }
              >
                {state.backupOffer.state === 'approved'
                  ? 'Approved (NW-1044)'
                  : state.backupOffer.state === 'awaiting'
                    ? 'Awaiting approval'
                    : state.backupOffer.state === 'searching'
                      ? 'Searching'
                      : 'No backup'}
              </StatusBadge>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['awaiting', 'searching', 'none'] as BackupState[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => actions.setBackupPreviewState(s)}
                  className={`min-h-[38px] px-3.5 rounded-[8px] border text-[12px] font-semibold capitalize ${
                    state.backupOffer.state === s
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-subtle text-on-surface border-outline-strong'
                  }`}
                >
                  Set {s}
                </button>
              ))}
            </div>
          </article>
        </div>
      )}

      {/* 7. DISPUTES */}
      {route === 'disputes' && (
        <div className="flex flex-col gap-4 max-w-3xl">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">Disputes</h1>
          {state.disputes.length === 0 ? (
            <div className="bg-surface border border-outline rounded-[12px] p-8 text-center flex flex-col items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-primary" />
              <p className="text-[16px] font-semibold text-on-surface">No open disputes</p>
              <p className="text-[13px] text-on-surface-muted max-w-md">
                Discrepancy reports filed by residents from Commitment Details appear here with full
                audit timelines.
              </p>
            </div>
          ) : (
            state.disputes.map((d) => (
              <article
                key={d.id}
                className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                      {d.id} · {d.commitmentId} · {d.submittedAt}
                    </p>
                    <h2 className="text-[16px] font-semibold text-on-surface mt-0.5">
                      {d.category} ({formatINR(d.amountInQuestion)})
                    </h2>
                    <p className="text-[13px] text-on-surface-muted mt-1">{d.description}</p>
                    <p className="text-[12px] text-secondary-text mt-1">
                      Resident: {d.residentName} · Provider: {d.providerName}
                    </p>
                  </div>
                  <StatusBadge tone={d.status === 'Resolved' ? 'positive' : 'warning'}>
                    {d.status}
                  </StatusBadge>
                </div>
                {d.status !== 'Resolved' ? (
                  <button
                    type="button"
                    onClick={() =>
                      actions.resolveDispute(
                        d.id,
                        'Reviewed timeline and invoice; resolution confirmed with resident and provider.',
                      )
                    }
                    className="self-start min-h-[40px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[13px] font-semibold"
                  >
                    Mark resolved
                  </button>
                ) : (
                  <p className="text-[13px] text-primary font-semibold">{d.resolutionNote}</p>
                )}
              </article>
            ))
          )}
        </div>
      )}

      {/* 8. RELIABILITY ANALYTICS */}
      {route === 'reliability-analytics' && (
        <div className="flex flex-col gap-6 max-w-4xl">
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Reliability analytics
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Rolling 90-day arrival and price accuracy ratios by provider (raw denominators retained)
            </p>
          </div>
          <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
            <h2 className="text-[16px] font-semibold text-on-surface">Show-up rate (90 days)</h2>
            <div className="flex flex-col gap-3.5">
              {state.providers.map((p) => {
                const pct = Math.round((p.arrived90d / Math.max(1, p.scheduled90d)) * 100);
                return (
                  <div key={p.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-semibold text-on-surface">
                        {p.name} <span className="font-normal text-on-surface-muted">({p.tradeLabel})</span>
                      </span>
                      <span className="tabular-nums font-semibold text-on-surface">
                        {p.arrived90d}/{p.scheduled90d} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full bg-surface-subtle rounded-full overflow-hidden border border-outline">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* 9. AUDIT HISTORY */}
      {route === 'audit-history' && (
        <div className="flex flex-col gap-4 max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
                Audit history
              </h1>
              <p className="text-[13px] text-on-surface-muted mt-0.5">
                Append-only record of quotes, approvals, cancellations, and verifications
              </p>
            </div>
            <div className="flex gap-1 p-1 rounded-[8px] bg-surface border border-outline-strong">
              {(['all', 'resident', 'provider', 'operations'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setAuditFilter(f)}
                  className={`min-h-[32px] px-3 rounded-[6px] text-[12px] font-semibold capitalize ${
                    auditFilter === f
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-surface border border-outline rounded-[12px] divide-y divide-outline">
            {filteredAudit.map((entry) => (
              <div
                key={entry.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                    {entry.timestamp} · {entry.actor} · {entry.entityId}
                  </p>
                  <p className="text-[14px] font-semibold text-on-surface mt-0.5">{entry.action}</p>
                  <p className="text-[13px] text-on-surface-muted">{entry.details}</p>
                </div>
                <StatusBadge tone="neutral">{entry.role}</StatusBadge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
