import React, { useState } from 'react';
import { ShieldCheck, Plus, CheckCircle2 } from 'lucide-react';
import type { CommitmentStatus, NearwiseState, ProviderRoute } from '../../types';
import {
  ModalDialog,
  PhotoFrame,
  ProviderAvatar,
  StatusBadge,
  formatINR,
  formatPct,
} from '../shared/ui';

export function ProviderViews({
  state,
  route,
  onNavigate,
  actions,
}: {
  state: NearwiseState;
  route: ProviderRoute;
  onNavigate: (r: ProviderRoute) => void;
  actions: {
    submitQuotation: (payload: {
      enquiryId: string;
      providerId: string;
      labour: number;
      materials: number;
      other: number;
      slotWindow: string;
      notes?: string;
    }) => void;
    updateCommitmentStatus: (
      commitmentId: string,
      status: CommitmentStatus,
      actorName: string,
      note: string,
    ) => void;
    requestAdditionalWork: (
      commitmentId: string,
      requestedBy: string,
      reason: string,
      amount: number,
    ) => void;
    toggleProviderLane: (providerId: string, lane: string) => void;
    toggleProviderTodayAvailability: (providerId: string) => void;
  };
}) {
  const rajan = state.providers.find((p) => p.id === 'rajan-k') ?? state.providers[0];
  const rajanEnquiries = state.enquiries.filter(
    (e) => e.category === 'Plumbing' || e.invitedProviderIds.includes(rajan.id),
  );
  const rajanQuotes = state.quotations.filter((q) => q.providerId === rajan.id);
  const rajanCommitments = state.commitments.filter((c) => c.providerId === rajan.id);
  const openEnquiries = rajanEnquiries.filter((e) => e.status !== 'Closed');

  const [quoteEnquiryId, setQuoteEnquiryId] = useState<string | null>(null);
  const [addonOpen, setAddonOpen] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      {/* 1. OVERVIEW */}
      {route === 'overview' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <ProviderAvatar provider={rajan} size="lg" />
              <div>
                <h1 className="text-[22px] sm:text-[26px] font-bold text-on-background tracking-[-0.25px]">
                  {rajan.name}
                </h1>
                <p className="text-[13px] text-on-surface-muted">
                  {rajan.tradeLabel} · {rajan.laneLabel} · Sunrise Nagar
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => actions.toggleProviderTodayAvailability(rajan.id)}
              className={`min-h-[42px] px-4 rounded-[8px] border text-[13px] font-semibold whitespace-nowrap transition-colors ${
                rajan.availableToday
                  ? 'bg-positive-container text-on-positive-container border-primary/20'
                  : 'bg-surface text-on-surface-muted border-outline-strong'
              }`}
            >
              {rajan.availableToday ? 'Available today (17:00–19:00)' : 'Marked unavailable today'}
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Show-up (90d)</p>
              <p className="text-[20px] font-bold text-on-surface tabular-nums mt-1">
                {rajan.arrived90d}/{rajan.scheduled90d} ({formatPct(rajan.arrived90d, rajan.scheduled90d)})
              </p>
            </div>
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Price accuracy</p>
              <p className="text-[20px] font-bold text-on-surface tabular-nums mt-1">
                {rajan.priceAccurateNum}/{rajan.priceAccurateDenom} ({formatPct(rajan.priceAccurateNum, rajan.priceAccurateDenom)})
              </p>
            </div>
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Open enquiries</p>
              <p className="text-[20px] font-bold text-primary tabular-nums mt-1">
                {openEnquiries.length}
              </p>
            </div>
            <div className="bg-surface border border-outline rounded-[12px] p-4">
              <p className="text-[12px] font-semibold text-on-surface-muted">Invoiced (latest)</p>
              <p className="text-[20px] font-bold text-on-surface tabular-nums mt-1">
                {formatINR(rajanCommitments.reduce((s, c) => s + (c.finalAmount || c.lockedAmount), 0))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold text-on-surface">Inbox enquiries</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('enquiries')}
                  className="text-[13px] font-semibold text-primary hover:underline"
                >
                  Open inbox
                </button>
              </div>
              {rajanEnquiries.slice(0, 3).map((enq) => (
                <div
                  key={enq.id}
                  className="p-3.5 rounded-[8px] bg-surface-subtle border border-outline flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-on-surface truncate tabular-nums">
                      {enq.id} · {enq.title}
                    </p>
                    <p className="text-[12px] text-on-surface-muted tabular-nums">
                      {enq.lane} · {enq.preferredWindow}
                    </p>
                  </div>
                  {enq.status === 'Closed' ? (
                    <StatusBadge tone="primary">Closed</StatusBadge>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setQuoteEnquiryId(enq.id)}
                      className="min-h-[34px] px-3 rounded-[6px] bg-primary-action text-on-primary-action text-[12px] font-semibold shrink-0"
                    >
                      Send quote
                    </button>
                  )}
                </div>
              ))}
            </section>

            <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-semibold text-on-surface">Jobs &amp; invoicing</h2>
                <button
                  type="button"
                  onClick={() => onNavigate('invoicing')}
                  className="text-[13px] font-semibold text-primary hover:underline"
                >
                  View ledger
                </button>
              </div>
              {rajanCommitments.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-[8px] bg-surface-subtle border border-outline flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-on-surface truncate tabular-nums">
                      {c.id} · {c.title}
                    </p>
                    <p className="text-[12px] text-on-surface-muted tabular-nums">
                      {c.residentName} · Locked {formatINR(c.lockedAmount)} · Final{' '}
                      {formatINR(c.finalAmount)}
                    </p>
                  </div>
                  <StatusBadge tone={c.status === 'Closed' ? 'primary' : 'positive'}>
                    {c.status}
                  </StatusBadge>
                </div>
              ))}
            </section>
          </div>
        </>
      )}

      {/* 2. ENQUIRIES */}
      {route === 'enquiries' && (
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Enquiries
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Incoming plumbing requests in Sunrise Nagar ({rajan.laneLabel})
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {rajanEnquiries.map((enq) => (
              <article
                key={enq.id}
                className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                      {enq.id} · {enq.lane} · Submitted {enq.submittedAt}
                    </p>
                    <h2 className="text-[18px] font-semibold text-on-surface mt-0.5">
                      {enq.title}
                    </h2>
                    <p className="text-[14px] text-on-surface-muted mt-1">{enq.description}</p>
                  </div>
                  <StatusBadge tone={enq.status === 'Closed' ? 'primary' : 'neutral'}>
                    {enq.status}
                  </StatusBadge>
                </div>

                {enq.photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {enq.photos.map((ph) => (
                      <PhotoFrame key={ph.id} url={ph.url} label={ph.label} />
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline">
                  <span className="text-[13px] text-on-surface-muted tabular-nums">
                    Preferred slot: <strong className="text-on-surface">{enq.preferredWindow}</strong>
                  </span>
                  {enq.status !== 'Closed' && (
                    <button
                      type="button"
                      onClick={() => setQuoteEnquiryId(enq.id)}
                      className="min-h-[42px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[13px] font-semibold hover:bg-primary"
                    >
                      Submit itemised quote
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 3. QUOTATIONS */}
      {route === 'quotations' && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
            Quotations
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rajanQuotes.map((q) => (
              <article
                key={q.id}
                className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                      {q.enquiryId} · Sent {q.submittedAt}
                    </p>
                    <h2 className="text-[18px] font-semibold text-on-surface tabular-nums mt-0.5">
                      {formatINR(q.total)}
                    </h2>
                  </div>
                  <StatusBadge tone={q.status === 'Accepted' ? 'positive' : 'neutral'}>
                    {q.status}
                  </StatusBadge>
                </div>
                <p className="text-[13px] text-on-surface-muted tabular-nums">
                  Labour {formatINR(q.labour)} · Materials {formatINR(q.materials)} · Other{' '}
                  {formatINR(q.other)}
                </p>
                <p className="text-[13px] text-on-surface tabular-nums">Slot: {q.slotWindow}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* 4. SCHEDULE */}
      {route === 'schedule' && (
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Schedule
            </h1>
            <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
              {rajan.workingHours}
            </p>
          </div>

          <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[16px] font-semibold text-on-surface">Today · Sun 20 Dec</h2>
                <p className="text-[13px] text-primary tabular-nums mt-0.5">
                  {rajan.availableToday ? rajan.todaySlot || '17:00–19:00 open' : 'Unavailable'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => actions.toggleProviderTodayAvailability(rajan.id)}
                className="min-h-[40px] px-4 rounded-[8px] border border-outline-strong text-[13px] font-semibold"
              >
                {rajan.availableToday ? 'Block today' : 'Open today'}
              </button>
            </div>
          </section>

          <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
            <h2 className="text-[16px] font-semibold text-on-surface">Committed slots</h2>
            <div className="divide-y divide-outline">
              {rajanCommitments.map((c) => (
                <div
                  key={c.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[14px] font-semibold text-on-surface tabular-nums">
                      {c.id} · {c.title}
                    </p>
                    <p className="text-[12px] text-on-surface-muted tabular-nums">
                      {c.slotWindow} · {c.lane} · {c.residentName}
                    </p>
                  </div>
                  <StatusBadge tone={c.status === 'Closed' ? 'primary' : 'positive'}>
                    {c.status}
                  </StatusBadge>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* 5. JOB UPDATES */}
      {route === 'job-updates' && (
        <div className="flex flex-col gap-4 max-w-3xl">
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Job updates
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Post verified arrival and completion milestones straight to the Nearwise ledger
            </p>
          </div>
          {rajanCommitments.map((c) => (
            <article
              key={c.id}
              className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                    {c.id} · {c.lane} · {c.residentName}
                  </span>
                  <h2 className="text-[18px] font-semibold text-on-surface mt-0.5">{c.title}</h2>
                </div>
                <StatusBadge tone={c.status === 'Closed' ? 'primary' : 'positive'}>
                  {c.status}
                </StatusBadge>
              </div>
              {c.status === 'Closed' ? (
                <p className="text-[13px] text-on-surface-muted flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  All 12 ledger milestones verified and closed with ₹0 variance.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['On my way', 'Provider departed toward ' + c.lane],
                      ['Arrived', 'Arrived (confirmed by one-time arrival code)'],
                      ['In progress', 'Work started on site'],
                      ['Completed', 'Work completed · awaiting resident confirmation'],
                    ] as const
                  ).map(([nextStatus, note]) => (
                    <button
                      key={nextStatus}
                      type="button"
                      onClick={() =>
                        actions.updateCommitmentStatus(c.id, nextStatus, rajan.name, note)
                      }
                      className={`min-h-[40px] px-3.5 rounded-[8px] border text-[13px] font-semibold transition-colors ${
                        c.status === nextStatus
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-subtle text-on-surface border-outline-strong hover:bg-outline/60'
                      }`}
                    >
                      {nextStatus}
                    </button>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      {/* 6. ADDITIONAL WORK */}
      {route === 'additional-work' && (
        <div className="flex flex-col gap-4 max-w-3xl">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
                Additional work
              </h1>
              <p className="text-[13px] text-on-surface-muted mt-0.5">
                All add-ons require resident approval before invoicing
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddonOpen(true)}
              className="min-h-[40px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Request add-on
            </button>
          </div>
          <div className="bg-surface border border-outline rounded-[12px] divide-y divide-outline">
            {state.additionalWork.map((a) => (
              <div key={a.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[14px] font-semibold text-on-surface tabular-nums">
                    {a.commitmentId} · {formatINR(a.amount)}
                  </p>
                  <p className="text-[13px] text-on-surface-muted mt-0.5">{a.reason}</p>
                  <p className="text-[12px] text-secondary-text tabular-nums mt-0.5">
                    Requested {a.requestedAt}
                    {a.resolvedAt ? ` · Resolved ${a.resolvedAt}` : ''}
                  </p>
                </div>
                <StatusBadge
                  tone={
                    a.status === 'Approved'
                      ? 'positive'
                      : a.status === 'Pending'
                        ? 'warning'
                        : 'neutral'
                  }
                >
                  {a.status}
                </StatusBadge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. INVOICING */}
      {route === 'invoicing' && (
        <div className="flex flex-col gap-4">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
            Invoicing
          </h1>
          <div className="bg-surface border border-outline rounded-[12px] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-outline bg-surface-subtle text-[12px] font-semibold text-on-surface-muted">
                  <th className="py-3 px-4">Commitment</th>
                  <th className="py-3 px-4">Resident</th>
                  <th className="py-3 px-4 text-right">Locked</th>
                  <th className="py-3 px-4 text-right">Approved add-on</th>
                  <th className="py-3 px-4 text-right">Final</th>
                  <th className="py-3 px-4 text-right">Variance</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline text-[13px] tabular-nums">
                {rajanCommitments.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4 font-semibold text-on-surface">{c.id}</td>
                    <td className="py-3 px-4 text-on-surface-muted">{c.residentName}</td>
                    <td className="py-3 px-4 text-right">{formatINR(c.lockedAmount)}</td>
                    <td className="py-3 px-4 text-right">{formatINR(c.additionAmount)}</td>
                    <td className="py-3 px-4 text-right font-semibold text-primary">
                      {formatINR(c.finalAmount)}
                    </td>
                    <td className="py-3 px-4 text-right text-primary">
                      {formatINR(c.varianceAmount)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge tone={c.status === 'Closed' ? 'primary' : 'positive'}>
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

      {/* 8. RELIABILITY RECORD */}
      {route === 'reliability-record' && (
        <div className="flex flex-col gap-5 max-w-3xl">
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Reliability record
            </h1>
            <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
              Rolling 90 days · {rajan.scheduled90d} scheduled jobs · No star ratings
            </p>
          </div>

          <section className="bg-surface border border-outline rounded-[12px] p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-surface-subtle rounded-[8px] p-3">
              <p className="text-[12px] font-semibold text-on-surface-muted">Arrived in slot</p>
              <p className="text-[16px] font-bold tabular-nums mt-1">
                {rajan.arrived90d}/{rajan.scheduled90d} ({formatPct(rajan.arrived90d, rajan.scheduled90d)})
              </p>
            </div>
            <div className="bg-surface-subtle rounded-[8px] p-3">
              <p className="text-[12px] font-semibold text-on-surface-muted">Price accuracy</p>
              <p className="text-[16px] font-bold tabular-nums mt-1">
                {rajan.priceAccurateNum}/{rajan.priceAccurateDenom} ({formatPct(rajan.priceAccurateNum, rajan.priceAccurateDenom)})
              </p>
            </div>
            <div className="bg-surface-subtle rounded-[8px] p-3">
              <p className="text-[12px] font-semibold text-on-surface-muted">Cancellations</p>
              <p className="text-[16px] font-bold tabular-nums mt-1">
                {rajan.cancellations90d}/{rajan.scheduled90d} (0 late)
              </p>
            </div>
            <div className="bg-surface-subtle rounded-[8px] p-3">
              <p className="text-[12px] font-semibold text-on-surface-muted">Repeat homes</p>
              <p className="text-[16px] font-bold tabular-nums mt-1">
                {rajan.repeatHouseholdsNum}/{rajan.repeatHouseholdsDenom} ({formatPct(rajan.repeatHouseholdsNum, rajan.repeatHouseholdsDenom)})
              </p>
            </div>
          </section>

          <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
            <h2 className="text-[16px] font-semibold text-on-surface">Lane breakdown</h2>
            {rajan.laneRecords.map((lr) => (
              <div
                key={lr.lane}
                className="p-3.5 rounded-[8px] bg-surface-subtle border border-outline flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[14px] font-semibold text-on-surface">{lr.lane}</p>
                  <p className="text-[13px] text-on-surface-muted tabular-nums">
                    {lr.scheduled} scheduled · {lr.arrived} arrived · {lr.cancellations}{' '}
                    cancellation{lr.cancellations === 1 ? '' : 's'}
                  </p>
                </div>
                {lr.limitedHistory && <StatusBadge tone="neutral">Limited history</StatusBadge>}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* 9. SERVICE LANES */}
      {route === 'service-lanes' && (
        <div className="flex flex-col gap-4 max-w-2xl">
          <div>
            <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
              Service lanes and availability
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Choose which Sunrise Nagar lanes you accept plumbing enquiries from
            </p>
          </div>
          <div className="bg-surface border border-outline rounded-[12px] divide-y divide-outline">
            {['Lane 3', 'Lane 4', 'Lane 5', 'Lane 6'].map((lane) => {
              const enabled = rajan.lanes.includes(lane);
              return (
                <div key={lane} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-semibold text-on-surface">{lane}</p>
                    <p className="text-[12px] text-on-surface-muted">
                      {lane === 'Lane 6'
                        ? 'Currently 0 verified plumbers — high demand'
                        : enabled
                          ? 'Receiving enquiries and quote requests'
                          : 'Paused'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => actions.toggleProviderLane(rajan.id, lane)}
                    className={`min-h-[38px] px-4 rounded-[8px] border text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      enabled
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface border-outline-strong hover:bg-surface-subtle'
                    }`}
                  >
                    {enabled ? 'Active' : 'Enable'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 10. VERIFICATION & PROFILE */}
      {route === 'verification-profile' && (
        <div className="flex flex-col gap-4 max-w-2xl">
          <h1 className="text-[24px] font-bold text-on-background tracking-[-0.25px]">
            Verification and profile
          </h1>
          <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <ProviderAvatar provider={rajan} size="lg" />
                <div>
                  <h2 className="text-[18px] font-semibold text-on-surface">{rajan.name}</h2>
                  <p className="text-[13px] text-on-surface-muted">
                    {rajan.tradeLabel} · Joined {rajan.joinedDate} · {rajan.phoneMasked}
                  </p>
                </div>
              </div>
              <StatusBadge
                tone="positive"
                icon={<ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />}
              >
                {rajan.verification}
              </StatusBadge>
            </div>
            <div className="pt-3 border-t border-outline">
              <p className="text-[12px] font-semibold text-on-surface-muted mb-2">
                Completed checks
              </p>
              <ul className="flex flex-col gap-1.5 text-[13px] text-on-surface">
                {rajan.verificationDocs.map((doc) => (
                  <li key={doc} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* Quote Builder Modal */}
      <QuoteModal
        open={Boolean(quoteEnquiryId)}
        enquiryId={quoteEnquiryId || ''}
        onClose={() => setQuoteEnquiryId(null)}
        onSubmit={(payload) => {
          actions.submitQuotation({
            enquiryId: quoteEnquiryId || 'NW-1042',
            providerId: rajan.id,
            ...payload,
          });
          setQuoteEnquiryId(null);
        }}
      />

      {/* Additional Work Modal */}
      <AddOnModal
        open={addonOpen}
        commitments={rajanCommitments}
        onClose={() => setAddonOpen(false)}
        onSubmit={(commitmentId, reason, amount) => {
          actions.requestAdditionalWork(commitmentId, rajan.name, reason, amount);
          setAddonOpen(false);
        }}
      />
    </div>
  );
}

function QuoteModal({
  open,
  enquiryId,
  onClose,
  onSubmit,
}: {
  open: boolean;
  enquiryId: string;
  onClose: () => void;
  onSubmit: (p: {
    labour: number;
    materials: number;
    other: number;
    slotWindow: string;
    notes?: string;
  }) => void;
}) {
  const [labour, setLabour] = useState('650');
  const [materials, setMaterials] = useState('900');
  const [other, setOther] = useState('150');
  const [slotWindow, setSlotWindow] = useState('Mon 21 Dec, 10:00–12:00');
  const [notes, setNotes] = useState('Includes standard seal kit and leak check.');
  const total = (Number(labour) || 0) + (Number(materials) || 0) + (Number(other) || 0);

  return (
    <ModalDialog
      open={open}
      title={`Itemised quote · ${enquiryId}`}
      subtitle="Quote is immutable once accepted by the resident."
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({
            labour: Number(labour) || 0,
            materials: Number(materials) || 0,
            other: Number(other) || 0,
            slotWindow,
            notes,
          });
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-3 gap-2.5">
          <label className="flex flex-col gap-1 text-[12px] font-semibold">
            Labour (₹)
            <input
              type="number"
              min="0"
              value={labour}
              onChange={(e) => setLabour(e.target.value)}
              className="min-h-[40px] border border-outline-strong rounded-[8px] px-2.5 text-[14px] tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold">
            Materials (₹)
            <input
              type="number"
              min="0"
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
              className="min-h-[40px] border border-outline-strong rounded-[8px] px-2.5 text-[14px] tabular-nums"
            />
          </label>
          <label className="flex flex-col gap-1 text-[12px] font-semibold">
            Other (₹)
            <input
              type="number"
              min="0"
              value={other}
              onChange={(e) => setOther(e.target.value)}
              className="min-h-[40px] border border-outline-strong rounded-[8px] px-2.5 text-[14px] tabular-nums"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Proposed arrival slot
          <select
            value={slotWindow}
            onChange={(e) => setSlotWindow(e.target.value)}
            className="min-h-[42px] bg-surface-subtle border border-outline rounded-[8px] px-3 text-[14px] font-normal"
          >
            <option>Sun 20 Dec, 17:00–19:00</option>
            <option>Mon 21 Dec, 10:00–12:00</option>
            <option>Mon 21 Dec, 14:00–16:00</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Scope note
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="min-h-[40px] border border-outline-strong rounded-[8px] px-3 text-[14px] font-normal"
          />
        </label>

        <div className="bg-surface-subtle rounded-[8px] p-3 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-on-surface-muted">Total quote</span>
          <span className="text-[18px] font-bold text-primary tabular-nums">
            {formatINR(total)}
          </span>
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-[8px] border border-outline-strong text-[14px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold"
          >
            Send quote
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function AddOnModal({
  open,
  commitments,
  onClose,
  onSubmit,
}: {
  open: boolean;
  commitments: NearwiseState['commitments'];
  onClose: () => void;
  onSubmit: (commitmentId: string, reason: string, amount: number) => void;
}) {
  const [commitmentId, setCommitmentId] = useState(commitments[0]?.id || 'NW-1042');
  const [amount, setAmount] = useState('250');
  const [reason, setReason] = useState('');

  return (
    <ModalDialog
      open={open}
      title="Request additional work"
      subtitle="Resident must explicitly approve before it can be added to the invoice."
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!reason.trim()) return;
          onSubmit(commitmentId, reason.trim(), Number(amount) || 0);
          setReason('');
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-[13px] font-semibold">
            Commitment
            <select
              value={commitmentId}
              onChange={(e) => setCommitmentId(e.target.value)}
              className="min-h-[42px] bg-surface-subtle border border-outline rounded-[8px] px-3 text-[14px] font-normal tabular-nums"
            >
              {commitments.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[13px] font-semibold">
            Amount (₹)
            <input
              type="number"
              min="1"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="min-h-[42px] border border-outline-strong rounded-[8px] px-3 text-[14px] tabular-nums"
            />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-[13px] font-semibold">
          Reason for extra work
          <textarea
            rows={2}
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Replace worn braided supply hose"
            className="border border-outline-strong rounded-[8px] p-3 text-[14px] font-normal"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-[8px] border border-outline-strong text-[14px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold"
          >
            Send for approval
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
