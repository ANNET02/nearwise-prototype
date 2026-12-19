import React, { useMemo, useState } from 'react';
import {
  Search,
  ArrowLeft,
  ShieldCheck,
  Info,
  Lock,
  Bookmark,
  Plus,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import type {
  AppRole,
  BackupState,
  NearwiseState,
  Provider,
  ResidentRoute,
  TradeCategory,
} from '../../types';
import {
  LocalityMapView,
  ModalDialog,
  PhotoFrame,
  ProviderAvatar,
  StatusBadge,
  formatINR,
  formatPct,
} from '../shared/ui';

export interface ResidentViewProps {
  state: NearwiseState;
  route: ResidentRoute;
  onNavigate: (route: ResidentRoute) => void;
  onSwitchRole: (role: AppRole) => void;
  selectedProviderId: string | null;
  onSelectProvider: (id: string | null) => void;
  selectedCommitmentId: string;
  onSelectCommitment: (id: string) => void;
  selectedEnquiryId: string;
  onSelectEnquiry: (id: string) => void;
  actions: {
    toggleSaveProvider: (id: string) => void;
    approveBackupOffer: () => void;
    declineBackupOffer: () => void;
    setBackupPreviewState: (s: BackupState) => void;
    submitEnquiry: (payload: {
      category: TradeCategory;
      title: string;
      description: string;
      lane: string;
      preferredWindow: string;
      targetProviderId?: string;
    }) => string;
    acceptQuotation: (quoteId: string) => void;
    submitReview: (
      commitmentId: string,
      outcome: 'Arrived on time' | 'Slightly late' | 'Price matched quote',
      text: string,
    ) => void;
    reportDiscrepancy: (
      commitmentId: string,
      category: string,
      description: string,
      amount: number,
    ) => void;
    resolveAdditionalWork: (id: string, approve: boolean) => void;
    setResidentLane: (lane: string) => void;
    resetPrototypeData: () => void;
  };
}

export function ResidentViews(props: ResidentViewProps) {
  const {
    state,
    route,
    onNavigate,
    onSwitchRole,
    selectedProviderId,
    onSelectProvider,
    selectedCommitmentId,
    onSelectCommitment,
    selectedEnquiryId,
    onSelectEnquiry,
    actions,
  } = props;

  const [newEnquiryOpen, setNewEnquiryOpen] = useState(false);
  const [newEnquiryTargetProvider, setNewEnquiryTargetProvider] = useState<Provider | null>(null);
  const [reviewOpenFor, setReviewOpenFor] = useState<string | null>(null);
  const [disputeOpenFor, setDisputeOpenFor] = useState<string | null>(null);

  // Local filters for Discovery
  const [discoveryMode, setDiscoveryMode] = useState<'list' | 'map'>('list');
  const [categoryFilter, setCategoryFilter] = useState<'All' | TradeCategory>('All');
  const [laneFilter, setLaneFilter] = useState<string>('All');
  const [chipVerified, setChipVerified] = useState(true);
  const [chipAvailableToday, setChipAvailableToday] = useState(false);
  const [chipBilingual, setChipBilingual] = useState(false);
  const [dashSearch, setDashSearch] = useState('');
  const [showUnderserved, setShowUnderserved] = useState(true);
  const [mapLane, setMapLane] = useState('Lane 3');

  const openProviderProfile = (providerId: string) => {
    onSelectProvider(providerId);
    onNavigate('find-providers');
  };

  const openNewEnquiry = (provider?: Provider) => {
    setNewEnquiryTargetProvider(provider ?? null);
    setNewEnquiryOpen(true);
  };

  // Filtered dashboard quick-jump matches
  const searchMatches = useMemo(() => {
    const q = dashSearch.trim().toLowerCase();
    if (!q) return null;
    const matchedProviders = state.providers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tradeLabel.toLowerCase().includes(q) ||
        p.trade.toLowerCase().includes(q) ||
        p.laneLabel.toLowerCase().includes(q),
    );
    const matchedCommitments = state.commitments.filter(
      (c) =>
        c.id.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.providerName.toLowerCase().includes(q),
    );
    return { matchedProviders, matchedCommitments };
  }, [dashSearch, state.providers, state.commitments]);

  const filteredProviders = useMemo(() => {
    return state.providers.filter((p) => {
      if (categoryFilter !== 'All' && p.trade !== categoryFilter) return false;
      if (laneFilter !== 'All' && !p.lanes.includes(laneFilter)) return false;
      if (chipVerified && p.verification === 'Suspended') return false;
      if (chipAvailableToday && !p.availableToday) return false;
      if (chipBilingual && !p.languages.includes('English')) return false;
      return true;
    });
  }, [state.providers, categoryFilter, laneFilter, chipVerified, chipAvailableToday, chipBilingual]);

  const nw1042 = state.commitments.find((c) => c.id === 'NW-1042');
  const nw1043 = state.commitments.find((c) => c.id === 'NW-1043');
  const nw1044 = state.commitments.find((c) => c.id === 'NW-1044');
  const openQuotesCount = state.quotations.filter((q) => q.status === 'Open').length;
  const savedProviders = state.providers.filter((p) => p.saved);
  const pendingAddOns = state.additionalWork.filter((a) => a.status === 'Pending');

  // If viewing a specific Provider Profile from Find providers or elsewhere
  if (route === 'find-providers' && selectedProviderId) {
    const provider = state.providers.find((p) => p.id === selectedProviderId);
    if (provider) {
      return (
        <>
          <ProviderProfileView
            provider={provider}
            onBack={() => onSelectProvider(null)}
            onRequestService={() => openNewEnquiry(provider)}
            onToggleSave={() => actions.toggleSaveProvider(provider.id)}
          />
          <NewEnquiryModal
            open={newEnquiryOpen}
            defaultLane={state.residentLane}
            targetProvider={newEnquiryTargetProvider}
            onClose={() => setNewEnquiryOpen(false)}
            onSubmit={(payload) => {
              const id = actions.submitEnquiry(payload);
              setNewEnquiryOpen(false);
              onSelectProvider(null);
              if (id) onSelectEnquiry(id);
              onNavigate('my-enquiries');
            }}
          />
        </>
      );
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* 1. OVERVIEW / RESIDENT DASHBOARD */}
      {route === 'overview' && (
        <>
          <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-[22px] sm:text-[26px] leading-[32px] font-bold text-on-background tracking-[-0.25px]">
                Hi, Meera Nair
              </h1>
              <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
                {state.residentLane} · Sun 20 Dec, 15:45
              </p>
            </div>
            <div className="flex items-center gap-2.5 w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search
                  className="w-4 h-4 text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <label htmlFor="dash-search" className="sr-only">
                  Search providers or commitments
                </label>
                <input
                  id="dash-search"
                  type="search"
                  value={dashSearch}
                  onChange={(e) => setDashSearch(e.target.value)}
                  placeholder="Search plumbers, electricians, or ID"
                  className="w-full min-h-[44px] bg-surface border border-outline-strong rounded-[8px] pl-9 pr-3 py-2 text-[14px] text-on-surface placeholder:text-on-surface-muted"
                />
              </div>
              <button
                type="button"
                onClick={() => openNewEnquiry()}
                className="min-h-[44px] px-4 py-2 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 hover:bg-primary transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">New enquiry</span>
                <span className="sm:hidden">Enquire</span>
              </button>
            </div>
          </section>

          {/* Quick search results panel */}
          {searchMatches && (
            <section className="bg-surface border border-outline rounded-[12px] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-semibold text-on-surface">
                  Search results for “{dashSearch}”
                </h2>
                <button
                  type="button"
                  onClick={() => setDashSearch('')}
                  className="text-[12px] font-semibold text-primary hover:underline"
                >
                  Clear
                </button>
              </div>
              {searchMatches.matchedProviders.length === 0 &&
              searchMatches.matchedCommitments.length === 0 ? (
                <p className="text-[13px] text-on-surface-muted">
                  No matching providers or commitments found in Sunrise Nagar.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {searchMatches.matchedProviders.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => openProviderProfile(p.id)}
                      className="text-left p-3 rounded-[8px] bg-surface-subtle border border-outline hover:border-outline-strong flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-[14px] font-semibold text-on-surface">{p.name}</p>
                        <p className="text-[12px] text-on-surface-muted">
                          {p.tradeLabel} · {p.laneLabel}
                        </p>
                      </div>
                      <StatusBadge tone={p.verification === 'Verified' ? 'positive' : 'neutral'}>
                        {p.verification}
                      </StatusBadge>
                    </button>
                  ))}
                  {searchMatches.matchedCommitments.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onSelectCommitment(c.id);
                        onNavigate('commitments');
                      }}
                      className="text-left p-3 rounded-[8px] bg-surface-subtle border border-outline hover:border-outline-strong flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="text-[14px] font-semibold text-on-surface tabular-nums">
                          {c.id} · {c.title}
                        </p>
                        <p className="text-[12px] text-on-surface-muted">{c.providerName}</p>
                      </div>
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
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Pending additional work request (cross-shell from Provider!) */}
          {pendingAddOns.map((addon) => (
            <section
              key={addon.id}
              className="bg-warning-container border border-terracotta rounded-[12px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-[12px] font-semibold text-on-warning-container tabular-nums">
                  APPROVAL REQUESTED · {addon.commitmentId}
                </p>
                <h2 className="text-[16px] font-semibold text-on-warning-container mt-0.5">
                  {addon.requestedBy} requested {formatINR(addon.amount)} additional work
                </h2>
                <p className="text-[13px] text-on-warning-container mt-1">{addon.reason}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => actions.resolveAdditionalWork(addon.id, true)}
                  className="min-h-[42px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[13px] font-semibold whitespace-nowrap"
                >
                  Approve ({formatINR(addon.amount)})
                </button>
                <button
                  type="button"
                  onClick={() => actions.resolveAdditionalWork(addon.id, false)}
                  className="min-h-[42px] px-4 rounded-[8px] bg-surface text-on-surface border border-outline-strong text-[13px] font-semibold whitespace-nowrap"
                >
                  Decline
                </button>
              </div>
            </section>
          ))}

          {/* Action Needed: NW-1043 Backup Offer (exact match to Resident_Dashboard__Mobile_.html) */}
          {state.backupOffer.state === 'awaiting' && (
            <section aria-label="Action needed">
              <article className="bg-warning-container border border-terracotta rounded-[12px] p-4 sm:p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[12px] font-semibold text-on-warning-container tabular-nums">
                      ACTION NEEDED · {state.backupOffer.originalCommitmentId}
                    </span>
                    <h2 className="text-[16px] sm:text-[18px] font-semibold text-on-warning-container mt-1">
                      Backup offer from {state.backupOffer.providerName}
                    </h2>
                  </div>
                  <StatusBadge tone="warning">Backup offered</StatusBadge>
                </div>
                <p className="text-[13px] sm:text-[14px] text-on-warning-container tabular-nums">
                  Binu T. cancelled 23h before slot. {state.backupOffer.providerName} quoted{' '}
                  {formatINR(state.backupOffer.quotedAmount)} for {state.backupOffer.proposedSlot} (
                  {state.backupOffer.responseMinutes} min response).
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={actions.approveBackupOffer}
                    className="sm:w-auto w-full inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold tabular-nums hover:bg-primary transition-colors whitespace-nowrap"
                  >
                    Approve backup ({formatINR(state.backupOffer.quotedAmount)})
                  </button>
                  <button
                    type="button"
                    onClick={actions.declineBackupOffer}
                    className="sm:w-auto w-full inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[8px] bg-surface text-on-surface border border-outline-strong text-[14px] font-semibold hover:bg-surface-subtle transition-colors whitespace-nowrap"
                  >
                    Decline offer
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('backup-requests')}
                    className="sm:ml-auto inline-flex items-center justify-center min-h-[44px] px-3 py-2 text-[13px] font-semibold text-on-warning-container underline underline-offset-2 whitespace-nowrap"
                  >
                    Review backup status
                  </button>
                </div>
              </article>
            </section>
          )}

          {state.backupOffer.state === 'approved' && nw1044 && (
            <section className="bg-positive-container border border-outline rounded-[12px] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-on-positive-container tabular-nums">
                  {nw1044.id} SCHEDULED · LINKED TO NW-1043
                </p>
                <p className="text-[14px] font-semibold text-on-positive-container mt-0.5 tabular-nums">
                  {nw1044.providerName} locked at {formatINR(nw1044.lockedAmount)} for {nw1044.slotWindow}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectCommitment(nw1044.id);
                  onNavigate('commitments');
                }}
                className="min-h-[40px] px-4 rounded-[8px] bg-primary text-on-primary text-[13px] font-semibold whitespace-nowrap shrink-0"
              >
                View {nw1044.id}
              </button>
            </section>
          )}

          {/* Balanced 2-column desktop layout / stacked mobile */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 flex flex-col gap-6">
              {/* Upcoming / Cancelled Commitments */}
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] leading-[24px] font-semibold text-on-background">
                    Upcoming commitments
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('commitments')}
                    className="text-[13px] font-semibold text-primary hover:underline whitespace-nowrap"
                  >
                    View all
                  </button>
                </div>

                {nw1044 && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCommitment(nw1044.id);
                      onNavigate('commitments');
                    }}
                    className="w-full text-left bg-surface border border-outline hover:border-outline-strong rounded-[12px] p-4 flex flex-col gap-2 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                        {nw1044.id} · {nw1044.category}
                      </span>
                      <StatusBadge tone="positive">{nw1044.status}</StatusBadge>
                    </div>
                    <h3 className="text-[16px] font-semibold text-on-surface">{nw1044.title}</h3>
                    <p className="text-[13px] text-on-surface-muted tabular-nums">
                      {nw1044.providerName} · Locked {formatINR(nw1044.lockedAmount)} · {nw1044.slotWindow}
                    </p>
                  </button>
                )}

                {nw1043 && (
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCommitment(nw1043.id);
                      onNavigate('commitments');
                    }}
                    className="w-full text-left bg-surface border border-outline hover:border-outline-strong rounded-[12px] p-4 flex flex-col gap-2 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                        {nw1043.id} · {nw1043.category}
                      </span>
                      <StatusBadge tone="warning">{nw1043.status}</StatusBadge>
                    </div>
                    <h3 className="text-[16px] font-semibold text-on-surface">{nw1043.title}</h3>
                    <p className="text-[13px] text-on-surface-muted tabular-nums">
                      {nw1043.providerName} · Locked {formatINR(nw1043.lockedAmount)} · {nw1043.slotWindow}
                    </p>
                  </button>
                )}
              </section>

              {/* Pending Quotations */}
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] leading-[24px] font-semibold text-on-background">
                    Pending quotations
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('quotations')}
                    className="text-[13px] font-semibold text-primary hover:underline whitespace-nowrap"
                  >
                    Compare quotes
                  </button>
                </div>
                <div className="bg-surface border border-outline rounded-[12px] p-4 flex flex-col gap-1.5">
                  {openQuotesCount > 0 ? (
                    <>
                      <p className="text-[16px] font-semibold text-on-surface tabular-nums">
                        {openQuotesCount} open {openQuotesCount === 1 ? 'quotation' : 'quotations'} waiting
                      </p>
                      <p className="text-[13px] text-on-surface-muted">
                        Review labour, materials, and slot windows side by side to lock your price.
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-[16px] font-semibold text-on-surface">No open quotations</p>
                      <p className="text-[13px] text-on-surface-muted">
                        Kitchen mixer tap enquiry closed (Rajan K. ₹1,850 accepted; Shaji M. ₹2,100 not accepted).
                      </p>
                    </>
                  )}
                </div>
              </section>

              {/* Recent Completed Job: NW-1042 */}
              {nw1042 && (
                <section className="flex flex-col gap-2.5">
                  <h2 className="text-[18px] leading-[24px] font-semibold text-on-background">
                    Recent completed job
                  </h2>
                  <article className="bg-surface border border-outline rounded-[12px] p-4 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                        {nw1042.id} · {nw1042.category}
                      </span>
                      <StatusBadge tone="primary">{nw1042.status}</StatusBadge>
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold text-on-surface">{nw1042.title}</h3>
                      <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
                        {nw1042.providerName} · Sat 19 Dec · Final {formatINR(nw1042.finalAmount)} (
                        {formatINR(nw1042.varianceAmount)} variance)
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <button
                        type="button"
                        onClick={() => setReviewOpenFor(nw1042.id)}
                        disabled={Boolean(nw1042.reviewed)}
                        className={`flex-1 inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-[8px] border text-[14px] font-semibold transition-colors ${
                          nw1042.reviewed
                            ? 'bg-positive-container text-on-positive-container border-outline cursor-default'
                            : 'bg-surface text-primary border-outline-strong hover:bg-surface-subtle'
                        }`}
                      >
                        {nw1042.reviewed ? 'Review submitted' : 'Leave review'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCommitment(nw1042.id);
                          onNavigate('commitments');
                        }}
                        className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-[8px] bg-surface-subtle text-on-surface border border-outline text-[14px] font-semibold hover:bg-outline/60 transition-colors whitespace-nowrap"
                      >
                        View timeline
                      </button>
                    </div>
                  </article>
                </section>
              )}
            </div>

            {/* Right Column: Saved Providers & Quick Locality Coverage */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] leading-[24px] font-semibold text-on-background">
                    Saved providers
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('saved-providers')}
                    className="text-[13px] font-semibold text-primary hover:underline whitespace-nowrap"
                  >
                    Manage
                  </button>
                </div>
                <div className="bg-surface border border-outline rounded-[12px] divide-y divide-outline">
                  {savedProviders.length === 0 ? (
                    <div className="p-4 text-[13px] text-on-surface-muted">
                      No saved providers yet. Bookmark pros from Find providers.
                    </div>
                  ) : (
                    savedProviders.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => openProviderProfile(p.id)}
                        className="w-full text-left p-4 flex items-center justify-between gap-3 hover:bg-surface-subtle/60 transition-colors first:rounded-t-[12px] last:rounded-b-[12px]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <ProviderAvatar provider={p} size="sm" />
                          <div className="min-w-0">
                            <p className="text-[15px] font-semibold text-on-surface truncate">
                              {p.name}
                            </p>
                            <p className="text-[12px] text-on-surface-muted tabular-nums">
                              {p.tradeLabel} · {p.id === 'anil-s' ? `${p.laneLabel} · ` : ''}
                              {p.arrived90d}/{p.scheduled90d} arrived (
                              {formatPct(p.arrived90d, p.scheduled90d)})
                            </p>
                          </div>
                        </div>
                        <StatusBadge tone="positive">{p.verification}</StatusBadge>
                      </button>
                    ))
                  )}
                </div>
              </section>

              <section className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[18px] leading-[24px] font-semibold text-on-background">
                    Locality snapshot
                  </h2>
                  <button
                    type="button"
                    onClick={() => onNavigate('locality-map')}
                    className="text-[13px] font-semibold text-primary hover:underline whitespace-nowrap"
                  >
                    Open map
                  </button>
                </div>
                <div className="bg-surface border border-outline rounded-[12px] p-4 flex flex-col gap-2">
                  {state.laneCoverage.map((l) => (
                    <div
                      key={l.lane}
                      className={`p-3 rounded-[8px] border flex items-center justify-between gap-2 text-[13px] ${
                        l.isUnderserved
                          ? 'bg-warning-container border-terracotta text-on-warning-container'
                          : 'bg-surface-subtle border-outline text-on-surface'
                      }`}
                    >
                      <span className="font-semibold truncate">
                        {l.lane} · {l.statusLabel}
                      </span>
                      <span className="font-semibold tabular-nums whitespace-nowrap shrink-0">
                        {l.totalProviders} {l.totalProviders === 1 ? 'pro' : 'pros'}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </>
      )}

      {/* 2. FIND PROVIDERS (matches Provider_Discovery__Mobile_.html) */}
      {route === 'find-providers' && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-[22px] sm:text-[24px] leading-[32px] font-bold text-on-background tracking-[-0.25px]">
                Find providers
              </h1>
              <p className="text-[13px] text-on-surface-muted mt-0.5">
                No paid ranking · Verified only
              </p>
            </div>
            <div
              role="group"
              aria-label="View mode"
              className="inline-flex rounded-[10px] border border-outline-strong bg-surface p-1 shrink-0"
            >
              <button
                type="button"
                aria-pressed={discoveryMode === 'list'}
                onClick={() => setDiscoveryMode('list')}
                className={`inline-flex items-center min-h-[36px] px-4 py-1 rounded-[6px] text-[13px] font-semibold transition-colors ${
                  discoveryMode === 'list'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                List
              </button>
              <button
                type="button"
                aria-pressed={discoveryMode === 'map'}
                onClick={() => setDiscoveryMode('map')}
                className={`inline-flex items-center min-h-[36px] px-4 py-1 rounded-[6px] text-[13px] font-semibold transition-colors ${
                  discoveryMode === 'map'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                Map
              </button>
            </div>
          </div>

          {/* Filters bar */}
          <section
            aria-label="Filters"
            className="bg-surface border border-outline rounded-[12px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
          >
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5">
              <select
                aria-label="Category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'All' | TradeCategory)}
                className="min-h-[40px] bg-surface-subtle border border-outline rounded-[8px] px-3 py-1.5 text-[13px] font-semibold text-on-surface"
              >
                <option value="All">Plumbing &amp; Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
              </select>
              <select
                aria-label="Lane"
                value={laneFilter}
                onChange={(e) => setLaneFilter(e.target.value)}
                className="min-h-[40px] bg-surface-subtle border border-outline rounded-[8px] px-3 py-1.5 text-[13px] font-semibold text-on-surface"
              >
                <option value="All">All lanes (3–6)</option>
                <option value="Lane 3">Lane 3</option>
                <option value="Lane 4">Lane 4</option>
                <option value="Lane 5">Lane 5</option>
                <option value="Lane 6">Lane 6</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={chipVerified}
                onClick={() => setChipVerified((v) => !v)}
                className={`inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors whitespace-nowrap ${
                  chipVerified
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-subtle text-on-surface border-outline hover:border-outline-strong'
                }`}
              >
                Verified
              </button>
              <button
                type="button"
                aria-pressed={chipAvailableToday}
                onClick={() => setChipAvailableToday((v) => !v)}
                className={`inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors whitespace-nowrap ${
                  chipAvailableToday
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-subtle text-on-surface border-outline hover:border-outline-strong'
                }`}
              >
                Available today
              </button>
              <button
                type="button"
                aria-pressed={chipBilingual}
                onClick={() => setChipBilingual((v) => !v)}
                className={`inline-flex items-center px-3 py-1.5 rounded-full text-[12px] font-semibold border transition-colors whitespace-nowrap ${
                  chipBilingual
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface-subtle text-on-surface border-outline hover:border-outline-strong'
                }`}
              >
                Malayalam / English
              </button>
            </div>
          </section>

          {discoveryMode === 'list' ? (
            filteredProviders.length === 0 ? (
              <div className="bg-surface border border-outline rounded-[12px] p-8 text-center flex flex-col items-center gap-3">
                <p className="text-[16px] font-semibold text-on-surface">
                  No providers match these filters
                </p>
                <p className="text-[13px] text-on-surface-muted max-w-md">
                  Lane 6 currently has 0 verified providers. Try clearing the lane or availability filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('All');
                    setLaneFilter('All');
                    setChipAvailableToday(false);
                    setChipBilingual(false);
                  }}
                  className="min-h-[40px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[13px] font-semibold"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredProviders.map((provider) => {
                  const limited = provider.verification === 'Limited history';
                  return (
                    <article
                      key={provider.id}
                      className="bg-surface border border-outline rounded-[12px] p-4 sm:p-5 flex flex-col gap-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <ProviderAvatar provider={provider} />
                          <div className="min-w-0">
                            <h2 className="text-[16px] font-semibold text-on-surface">
                              {provider.name}
                            </h2>
                            <p className="text-[13px] text-on-surface-muted mt-0.5">
                              {provider.tradeLabel}
                              {provider.backupBench ? ' · Backup bench' : ''} · {provider.laneLabel}
                              {provider.availableToday ? ' · Available today' : ''}
                            </p>
                          </div>
                        </div>
                        <StatusBadge
                          tone={
                            provider.verification === 'Verified'
                              ? 'positive'
                              : provider.verification === 'Suspended'
                                ? 'error'
                                : 'neutral'
                          }
                        >
                          {provider.verification}
                        </StatusBadge>
                      </div>

                      {limited ? (
                        <p className="text-[13px] text-on-surface-muted tabular-nums">
                          {provider.scheduled90d} scheduled jobs in last 90 days · Raw counts only
                        </p>
                      ) : (
                        <div className="bg-surface-subtle rounded-[8px] p-3 grid grid-cols-2 gap-3">
                          <div>
                            <p className="text-[12px] font-semibold text-on-surface-muted">
                              Show-up (90d)
                            </p>
                            <p className="text-[13px] font-semibold text-on-surface tabular-nums mt-0.5">
                              {provider.arrived90d} / {provider.scheduled90d} (
                              {formatPct(provider.arrived90d, provider.scheduled90d)})
                            </p>
                          </div>
                          <div>
                            <p className="text-[12px] font-semibold text-on-surface-muted">
                              Price accuracy
                            </p>
                            <p className="text-[13px] font-semibold text-on-surface tabular-nums mt-0.5">
                              {provider.priceAccurateNum} / {provider.priceAccurateDenom} (
                              {formatPct(provider.priceAccurateNum, provider.priceAccurateDenom)})
                            </p>
                          </div>
                          <div>
                            <p className="text-[12px] font-semibold text-on-surface-muted">
                              Cancellations
                            </p>
                            <p className="text-[13px] font-semibold text-on-surface tabular-nums mt-0.5">
                              {provider.cancellations90d} / {provider.scheduled90d} (
                              {formatPct(provider.cancellations90d, provider.scheduled90d)})
                            </p>
                          </div>
                          <div>
                            <p className="text-[12px] font-semibold text-on-surface-muted">
                              {provider.backupBench ? 'Backup response' : 'Response'}
                            </p>
                            <p className="text-[13px] font-semibold text-on-surface tabular-nums mt-0.5">
                              {provider.responseLabel}
                            </p>
                          </div>
                        </div>
                      )}

                      <div className="mt-auto flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProvider(provider.id)}
                          className={`flex-1 inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-[8px] text-[14px] font-semibold transition-colors ${
                            provider.id === 'rajan-k'
                              ? 'bg-primary-action text-on-primary-action hover:bg-primary'
                              : 'bg-surface text-primary border border-outline-strong hover:bg-surface-subtle'
                          }`}
                        >
                          View profile
                        </button>
                        <button
                          type="button"
                          onClick={() => actions.toggleSaveProvider(provider.id)}
                          aria-label={provider.saved ? `Unsave ${provider.name}` : `Save ${provider.name}`}
                          className={`w-11 h-11 inline-flex items-center justify-center rounded-[8px] border shrink-0 transition-colors ${
                            provider.saved
                              ? 'bg-positive-container text-on-positive-container border-primary/30'
                              : 'bg-surface text-on-surface-muted border-outline-strong hover:text-on-surface'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${provider.saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>
            )
          ) : (
            <LocalityMapView
              lanes={state.laneCoverage}
              showUnderserved={showUnderserved}
              onToggleUnderserved={() => setShowUnderserved((v) => !v)}
              selectedLane={mapLane}
              onSelectLane={setMapLane}
            />
          )}
        </>
      )}

      {/* 3. LOCALITY MAP */}
      {route === 'locality-map' && (
        <>
          <div>
            <h1 className="text-[24px] leading-[32px] font-bold text-on-background tracking-[-0.25px]">
              Locality map
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Sunrise Nagar (Lanes 3–6) coverage and backup bench availability
            </p>
          </div>
          <LocalityMapView
            lanes={state.laneCoverage}
            showUnderserved={showUnderserved}
            onToggleUnderserved={() => setShowUnderserved((v) => !v)}
            selectedLane={mapLane}
            onSelectLane={setMapLane}
          />
        </>
      )}

      {/* 4. MY ENQUIRIES (matches Service_Enquiry__Mobile_.html) */}
      {route === 'my-enquiries' && (
        <EnquiriesSection
          enquiries={state.enquiries}
          selectedId={selectedEnquiryId}
          onSelect={onSelectEnquiry}
          onOpenNew={() => openNewEnquiry()}
          onBackToRajan={() => openProviderProfile('rajan-k')}
          onGoQuotes={() => onNavigate('quotations')}
        />
      )}

      {/* 5. QUOTATIONS (matches Quotation_Comparison__Mobile_.html) */}
      {route === 'quotations' && (
        <QuotationsSection
          state={state}
          onAccept={actions.acceptQuotation}
          onOpenNewEnquiry={() => openNewEnquiry()}
        />
      )}

      {/* 6. COMMITMENTS (matches Commitment_Details__Mobile_.html) */}
      {route === 'commitments' && (
        <CommitmentsSection
          commitments={state.commitments}
          additionalWork={state.additionalWork}
          selectedId={selectedCommitmentId}
          onSelect={onSelectCommitment}
          onOpenReview={(id) => setReviewOpenFor(id)}
          onOpenDispute={(id) => setDisputeOpenFor(id)}
          onGoBackup={() => onNavigate('backup-requests')}
          onResolveAddon={actions.resolveAdditionalWork}
        />
      )}

      {/* 7. BACKUP REQUESTS (matches Backup_Provider_Status__Mobile_.html) */}
      {route === 'backup-requests' && (
        <BackupStatusSection
          offer={state.backupOffer}
          onSetState={actions.setBackupPreviewState}
          onApprove={actions.approveBackupOffer}
          onDecline={actions.declineBackupOffer}
          onBackToCommitment={() => {
            onSelectCommitment('NW-1043');
            onNavigate('commitments');
          }}
        />
      )}

      {/* 8. SAVED PROVIDERS */}
      {route === 'saved-providers' && (
        <div className="flex flex-col gap-4">
          <div>
            <h1 className="text-[24px] leading-[32px] font-bold text-on-background tracking-[-0.25px]">
              Saved providers
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Trusted neighbourhood pros bookmarked by Meera Nair ({state.residentLane})
            </p>
          </div>
          {savedProviders.length === 0 ? (
            <div className="bg-surface border border-outline rounded-[12px] p-8 text-center flex flex-col items-center gap-3">
              <p className="text-[16px] font-semibold text-on-surface">No saved providers</p>
              <button
                type="button"
                onClick={() => onNavigate('find-providers')}
                className="min-h-[42px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold"
              >
                Browse providers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedProviders.map((p) => (
                <article
                  key={p.id}
                  className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <ProviderAvatar provider={p} />
                      <div>
                        <h2 className="text-[16px] font-semibold text-on-surface">{p.name}</h2>
                        <p className="text-[13px] text-on-surface-muted">
                          {p.tradeLabel} · {p.laneLabel}
                        </p>
                      </div>
                    </div>
                    <StatusBadge tone="positive">{p.verification}</StatusBadge>
                  </div>
                  <p className="text-[13px] text-on-surface-muted tabular-nums">
                    Show-up (90d): {p.arrived90d}/{p.scheduled90d} (
                    {formatPct(p.arrived90d, p.scheduled90d)}) · Response: {p.responseLabel}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openProviderProfile(p.id)}
                      className="flex-1 min-h-[42px] px-4 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold"
                    >
                      View profile
                    </button>
                    <button
                      type="button"
                      onClick={() => actions.toggleSaveProvider(p.id)}
                      className="min-h-[42px] px-4 rounded-[8px] bg-surface text-on-surface border border-outline-strong text-[13px] font-semibold hover:bg-surface-subtle"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 9. SETTINGS */}
      {route === 'settings' && (
        <div className="flex flex-col gap-6 max-w-2xl">
          <div>
            <h1 className="text-[24px] leading-[32px] font-bold text-on-background tracking-[-0.25px]">
              Settings
            </h1>
            <p className="text-[13px] text-on-surface-muted mt-0.5">
              Resident profile, lane preferences, and workspace tools
            </p>
          </div>

          <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
            <h2 className="text-[16px] font-semibold text-on-surface">Resident household</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-[12px] font-semibold text-on-surface-muted">Account holder</p>
                <p className="text-[14px] font-semibold text-on-surface mt-0.5">Meera Nair</p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-on-surface-muted">Status</p>
                <p className="text-[14px] font-semibold text-primary mt-0.5">Verified resident</p>
              </div>
            </div>
            <div className="pt-3 border-t border-outline flex flex-col gap-2">
              <label
                htmlFor="resident-default-lane"
                className="text-[13px] font-semibold text-on-surface"
              >
                Default lane
              </label>
              <select
                id="resident-default-lane"
                value={state.residentLane}
                onChange={(e) => actions.setResidentLane(e.target.value)}
                className="max-w-xs min-h-[42px] bg-surface-subtle border border-outline rounded-[8px] px-3 py-2 text-[14px] font-semibold text-on-surface"
              >
                <option value="Lane 3">Lane 3</option>
                <option value="Lane 4">Lane 4</option>
                <option value="Lane 5">Lane 5</option>
                <option value="Lane 6">Lane 6</option>
              </select>
            </div>
          </section>

          <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
            <h2 className="text-[16px] font-semibold text-on-surface">Explore other workspaces</h2>
            <p className="text-[13px] text-on-surface-muted">
              Changes made here reflect immediately across Provider and Operations views.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onSwitchRole('provider')}
                className="min-h-[40px] px-4 rounded-[8px] bg-surface-subtle border border-outline-strong text-[13px] font-semibold text-on-surface hover:bg-outline/60"
              >
                Open Provider shell (Rajan K.)
              </button>
              <button
                type="button"
                onClick={() => onSwitchRole('operations')}
                className="min-h-[40px] px-4 rounded-[8px] bg-surface-subtle border border-outline-strong text-[13px] font-semibold text-on-surface hover:bg-outline/60"
              >
                Open Operations shell (Kochi)
              </button>
            </div>
          </section>

          <section className="bg-surface border border-outline rounded-[12px] p-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[16px] font-semibold text-on-surface">Prototype data snapshot</h2>
              <p className="text-[13px] text-on-surface-muted mt-0.5">
                Restore Sun 20 Dec, 15:45 initial state across all three shells.
              </p>
            </div>
            <button
              type="button"
              onClick={actions.resetPrototypeData}
              className="min-h-[40px] px-4 rounded-[8px] bg-surface border border-outline-strong text-[13px] font-semibold text-on-surface hover:bg-surface-subtle inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Reset data
            </button>
          </section>
        </div>
      )}

      {/* Modals */}
      <NewEnquiryModal
        open={newEnquiryOpen}
        defaultLane={state.residentLane}
        targetProvider={newEnquiryTargetProvider}
        onClose={() => setNewEnquiryOpen(false)}
        onSubmit={(payload) => {
          const id = actions.submitEnquiry(payload);
          setNewEnquiryOpen(false);
          if (id) onSelectEnquiry(id);
          onNavigate('my-enquiries');
        }}
      />

      <ReviewModal
        open={Boolean(reviewOpenFor)}
        commitmentId={reviewOpenFor || 'NW-1042'}
        onClose={() => setReviewOpenFor(null)}
        onSubmit={(outcome, text) => {
          if (reviewOpenFor) actions.submitReview(reviewOpenFor, outcome, text);
          setReviewOpenFor(null);
        }}
      />

      <DisputeModal
        open={Boolean(disputeOpenFor)}
        commitmentId={disputeOpenFor || 'NW-1042'}
        onClose={() => setDisputeOpenFor(null)}
        onSubmit={(category, description, amount) => {
          if (disputeOpenFor) actions.reportDiscrepancy(disputeOpenFor, category, description, amount);
          setDisputeOpenFor(null);
        }}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Provider Profile (matches Provider_Profile__Rajan_K.__Mobile_.html)         */
/* -------------------------------------------------------------------------- */
function ProviderProfileView({
  provider,
  onBack,
  onRequestService,
  onToggleSave,
}: {
  provider: Provider;
  onBack: () => void;
  onRequestService: () => void;
  onToggleSave: () => void;
}) {
  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[40px] text-[14px] font-semibold text-on-surface hover:text-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to providers</span>
        </button>
        <button
          type="button"
          onClick={onToggleSave}
          className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-[8px] border text-[13px] font-semibold transition-colors ${
            provider.saved
              ? 'bg-positive-container text-on-positive-container border-primary/30'
              : 'bg-surface text-on-surface border-outline-strong'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${provider.saved ? 'fill-current' : ''}`} />
          <span>{provider.saved ? 'Saved' : 'Save provider'}</span>
        </button>
      </div>

      {/* Header Summary */}
      <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <ProviderAvatar provider={provider} size="lg" />
            <div className="min-w-0">
              <h1 className="text-[22px] font-bold text-on-surface tracking-[-0.2px]">
                {provider.name}
              </h1>
              <p className="text-[13px] sm:text-[14px] text-on-surface-muted mt-0.5">
                {provider.tradeLabel} · {provider.laneLabel} · {provider.languages.join(', ')}
              </p>
            </div>
          </div>
          <StatusBadge
            tone={provider.verification === 'Verified' ? 'positive' : 'neutral'}
            icon={
              provider.verification === 'Verified' ? (
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              ) : undefined
            }
          >
            {provider.verification}
          </StatusBadge>
        </div>
        <button
          type="button"
          onClick={onRequestService}
          className="w-full sm:w-auto sm:self-start inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold hover:bg-primary transition-colors"
        >
          Request service
        </button>
      </section>

      {/* Reliability Record */}
      <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
        <div>
          <h2 className="text-[18px] font-semibold text-on-surface">Reliability record</h2>
          <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
            Rolling 90 days · {provider.scheduled90d} scheduled jobs · No star ratings
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-surface-subtle rounded-[8px] p-3">
            <p className="text-[12px] font-semibold text-on-surface-muted">Arrived in slot</p>
            <p className="text-[15px] font-semibold text-on-surface tabular-nums mt-1">
              {provider.arrived90d} / {provider.scheduled90d} (
              {formatPct(provider.arrived90d, provider.scheduled90d)})
            </p>
          </div>
          <div className="bg-surface-subtle rounded-[8px] p-3">
            <p className="text-[12px] font-semibold text-on-surface-muted">Cancellations</p>
            <p className="text-[15px] font-semibold text-on-surface tabular-nums mt-1">
              {provider.cancellations90d} / {provider.scheduled90d} (
              {formatPct(provider.cancellations90d, provider.scheduled90d)} ·{' '}
              {provider.lateCancellations90d} late)
            </p>
          </div>
          <div className="bg-surface-subtle rounded-[8px] p-3">
            <p className="text-[12px] font-semibold text-on-surface-muted">Price accuracy</p>
            <p className="text-[15px] font-semibold text-on-surface tabular-nums mt-1">
              {provider.priceAccurateNum} / {provider.priceAccurateDenom} (
              {formatPct(provider.priceAccurateNum, provider.priceAccurateDenom)})
            </p>
          </div>
          <div className="bg-surface-subtle rounded-[8px] p-3">
            <p className="text-[12px] font-semibold text-on-surface-muted">Repeat households</p>
            <p className="text-[15px] font-semibold text-on-surface tabular-nums mt-1">
              {provider.repeatHouseholdsNum} / {provider.repeatHouseholdsDenom} (
              {formatPct(provider.repeatHouseholdsNum, provider.repeatHouseholdsDenom)})
            </p>
          </div>
        </div>

        {/* Separate per-lane records */}
        <div className="flex flex-col gap-2.5 pt-3 border-t border-outline">
          {provider.laneRecords.map((rec) => (
            <div
              key={rec.lane}
              className="bg-background border border-outline rounded-[8px] p-3.5 flex flex-col gap-1"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold text-on-surface">{rec.lane}</p>
                {rec.limitedHistory && <StatusBadge tone="neutral">Limited history</StatusBadge>}
              </div>
              <p className="text-[13px] text-on-surface-muted tabular-nums">
                {rec.limitedHistory
                  ? `${rec.scheduled} scheduled · ${rec.arrived} arrived (${rec.note || 'raw counts only'})`
                  : `${rec.scheduled} scheduled · ${rec.arrived} arrived (${formatPct(
                      rec.arrived,
                      rec.scheduled,
                    )}) · ${rec.cancellations} cancellation${
                      rec.cancellations === 1 ? '' : 's'
                    } (${formatPct(rec.cancellations, rec.scheduled)})`}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Availability & Typical Pricing */}
      <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-1.5">
        <h2 className="text-[18px] font-semibold text-on-surface">Availability &amp; pricing</h2>
        <p className="text-[14px] font-semibold text-primary tabular-nums mt-1">
          {provider.availableToday
            ? `Today (Sun 20 Dec): ${provider.todaySlot || 'Open slots available'}`
            : 'Next available: Tomorrow morning'}
        </p>
        <p className="text-[13px] text-on-surface-muted tabular-nums">
          {provider.workingHours}
          {provider.typicalRef ? ` · ${provider.typicalRef}` : ''}
        </p>
      </section>

      {/* Verified Job Feedback */}
      <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
        <h2 className="text-[18px] font-semibold text-on-surface">Verified job feedback</h2>
        {provider.feedback.length === 0 ? (
          <p className="text-[13px] text-on-surface-muted">
            No closed-job resident notes published yet.
          </p>
        ) : (
          <div className="divide-y divide-outline">
            {provider.feedback.map((fb) => (
              <div key={fb.id} className="py-2.5 first:pt-0 last:pb-0">
                <p className="text-[13px] font-semibold text-on-surface tabular-nums">
                  {fb.residentName} · {fb.jobId} (Closed {fb.closedDate})
                </p>
                <p className="text-[13px] text-on-surface-muted mt-0.5">{fb.summary}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Service Enquiries (matches Service_Enquiry__Mobile_.html)                   */
/* -------------------------------------------------------------------------- */
function EnquiriesSection({
  enquiries,
  selectedId,
  onSelect,
  onOpenNew,
  onBackToRajan,
  onGoQuotes,
}: {
  enquiries: NearwiseState['enquiries'];
  selectedId: string;
  onSelect: (id: string) => void;
  onOpenNew: () => void;
  onBackToRajan: () => void;
  onGoQuotes: () => void;
}) {
  const active = enquiries.find((e) => e.id === selectedId) ?? enquiries[0];

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToRajan}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Rajan K. profile</span>
        </button>
        <div className="flex items-center gap-2">
          <StatusBadge tone="neutral">
            <span className="tabular-nums">{active.asSeenAt}</span>
          </StatusBadge>
          <button
            type="button"
            onClick={onOpenNew}
            className="min-h-[36px] px-3 rounded-[8px] bg-primary-action text-on-primary-action text-[13px] font-semibold inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            New enquiry
          </button>
        </div>
      </div>

      {/* Enquiry selector if more than one */}
      {enquiries.length > 1 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Select enquiry">
          {enquiries.map((enq) => (
            <button
              key={enq.id}
              type="button"
              role="tab"
              aria-selected={enq.id === active.id}
              onClick={() => onSelect(enq.id)}
              className={`min-h-[36px] px-3 rounded-[8px] border text-[13px] font-semibold tabular-nums transition-colors ${
                enq.id === active.id
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface text-on-surface-muted border-outline-strong hover:text-on-surface'
              }`}
            >
              {enq.id} · {enq.category}
            </button>
          ))}
        </div>
      )}

      <section className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
            {active.id}
          </span>
          <StatusBadge tone={active.status === 'Closed' ? 'primary' : 'neutral'}>
            {active.status}
          </StatusBadge>
        </div>
        <h1 className="text-[22px] font-bold text-on-background tracking-[-0.2px]">
          Service enquiry
        </h1>
        <p className="text-[13px] text-on-surface-muted tabular-nums">
          Submitted {active.submittedAt} by {active.submittedBy}
        </p>
      </section>

      {/* Not a booking notice */}
      <div
        role="status"
        className="bg-positive-container border border-outline rounded-[12px] p-3.5 flex items-start gap-2.5"
      >
        <Info className="w-5 h-5 text-on-positive-container shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-[13px] text-on-positive-container">
          Sending an enquiry is not a booking. Your slot and price only lock after you review
          itemised quotes and accept one.
        </p>
      </div>

      {/* Enquiry Details Card */}
      <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
        <div>
          <p className="text-[12px] font-semibold text-on-surface-muted">Category</p>
          <p className="text-[16px] font-semibold text-on-surface mt-0.5">{active.category}</p>
        </div>
        <div className="pt-3 border-t border-outline">
          <p className="text-[12px] font-semibold text-on-surface-muted">Issue description</p>
          <p className="text-[14px] text-on-surface mt-1">{active.description}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-outline">
          <div>
            <p className="text-[12px] font-semibold text-on-surface-muted">Locality &amp; lane</p>
            <p className="text-[14px] text-on-surface mt-0.5">
              {active.locality} · {active.lane}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-semibold text-on-surface-muted">Preferred window</p>
            <p className="text-[14px] text-on-surface tabular-nums mt-0.5">
              {active.preferredWindow}
            </p>
          </div>
        </div>

        {/* Attached Photos */}
        {active.photos.length > 0 && (
          <div className="pt-3 border-t border-outline flex flex-col gap-2.5">
            <p className="text-[12px] font-semibold text-on-surface-muted">
              Attached photos ({active.photos.length})
            </p>
            <div className="grid grid-cols-2 gap-3">
              {active.photos.map((ph) => (
                <PhotoFrame key={ph.id} url={ph.url} label={ph.label} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Expected Next Steps */}
      <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold text-on-surface">Expected next steps</h2>
          <button
            type="button"
            onClick={onGoQuotes}
            className="text-[13px] font-semibold text-primary hover:underline"
          >
            View quotations
          </button>
        </div>
        <ol className="flex flex-col gap-2.5 text-[13px] text-on-surface-muted">
          <li className="flex items-start gap-2.5">
            <span className="font-semibold text-primary tabular-nums">1.</span>
            <span>
              Verified {active.category.toLowerCase()} pros in {active.lane} (including Rajan K. and
              Shaji M. for plumbing) review your photos and submit itemised quotes.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-semibold text-primary tabular-nums">2.</span>
            <span>
              You compare labour, materials, and slot windows side by side before accepting.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="font-semibold text-primary tabular-nums">3.</span>
            <span>Accepting a quote locks the price and schedules your two-hour arrival window.</span>
          </li>
        </ol>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Quotation Comparison (matches Quotation_Comparison__Mobile_.html)           */
/* -------------------------------------------------------------------------- */
function QuotationsSection({
  state,
  onAccept,
  onOpenNewEnquiry,
}: {
  state: NearwiseState;
  onAccept: (quoteId: string) => void;
  onOpenNewEnquiry: () => void;
}) {
  const enquiryIds = Array.from(new Set(['NW-1042', ...state.quotations.map((q) => q.enquiryId)]));
  const [activeEnq, setActiveEnq] = useState(enquiryIds[0]);
  const quotes = state.quotations.filter((q) => q.enquiryId === activeEnq);
  const accepted = quotes.find((q) => q.status === 'Accepted');

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
          {activeEnq} · Quotations
        </span>
        <StatusBadge tone="neutral">
          <span className="tabular-nums">
            {activeEnq === 'NW-1042' ? 'As seen Thu 17 Dec, 10:14' : 'Live prototype state'}
          </span>
        </StatusBadge>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] sm:text-[24px] font-bold text-on-background tracking-[-0.2px]">
          Compare quotes
        </h1>
        {enquiryIds.length > 1 && (
          <div className="flex gap-1.5">
            {enquiryIds.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveEnq(id)}
                className={`min-h-[34px] px-3 rounded-[6px] text-[12px] font-semibold border tabular-nums ${
                  activeEnq === id
                    ? 'bg-primary text-on-primary border-primary'
                    : 'bg-surface text-on-surface-muted border-outline-strong'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
        )}
      </div>

      {accepted ? (
        <div className="bg-positive-container border border-outline rounded-[12px] p-4 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-on-positive-container" aria-hidden="true" />
            <span className="text-[16px] font-semibold text-on-positive-container tabular-nums">
              Price locked at {formatINR(accepted.total)}
            </span>
          </div>
          <p className="text-[13px] text-on-positive-container">
            {accepted.providerName}’s quote was accepted
            {accepted.enquiryId === 'NW-1042' ? ' at 10:14' : ''}. Quotes are immutable once
            accepted.
          </p>
        </div>
      ) : (
        <div className="bg-surface-subtle border border-outline rounded-[12px] p-4 flex items-center justify-between gap-3">
          <p className="text-[13px] text-on-surface-muted">
            {quotes.length === 0
              ? 'No quotes submitted for this enquiry yet. Open the Provider shell to send an itemised quote.'
              : 'Select one itemised quote below to lock the price and schedule the arrival slot.'}
          </p>
          {quotes.length === 0 && (
            <button
              type="button"
              onClick={onOpenNewEnquiry}
              className="text-[13px] font-semibold text-primary whitespace-nowrap shrink-0 hover:underline"
            >
              New enquiry
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {quotes.map((q) => {
          const isAccepted = q.status === 'Accepted';
          return (
            <article
              key={q.id}
              className={`bg-surface rounded-[12px] p-5 flex flex-col gap-4 ${
                isAccepted ? 'border-2 border-primary' : 'border border-outline'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[18px] font-semibold text-on-surface">{q.providerName}</h2>
                  <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
                    {q.slotWindow}
                  </p>
                </div>
                <StatusBadge tone={isAccepted ? 'positive' : 'neutral'}>{q.status}</StatusBadge>
              </div>

              <div className="bg-surface-subtle rounded-[8px] p-3.5 flex flex-col gap-2">
                <div className="flex justify-between gap-2 text-[13px]">
                  <span className="text-on-surface-muted">Labour / Materials / Other</span>
                  <span className="font-semibold text-on-surface tabular-nums whitespace-nowrap">
                    {formatINR(q.labour)} / {formatINR(q.materials)} / {formatINR(q.other)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-outline items-center">
                  <span className="text-[14px] font-semibold text-on-surface">
                    {isAccepted ? 'Locked total' : 'Quoted total'}
                  </span>
                  <span
                    className={`text-[17px] font-bold tabular-nums ${
                      isAccepted ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    {formatINR(q.total)}
                  </span>
                </div>
              </div>

              <p className="text-[13px] text-on-surface-muted tabular-nums">{q.reliabilityNote}</p>

              {q.status === 'Open' && (
                <button
                  type="button"
                  onClick={() => onAccept(q.id)}
                  className="mt-auto w-full min-h-[44px] px-4 py-2 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold tabular-nums hover:bg-primary transition-colors"
                >
                  Accept quote ({formatINR(q.total)})
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Commitment Details (matches Commitment_Details__Mobile_.html)               */
/* -------------------------------------------------------------------------- */
function CommitmentsSection({
  commitments,
  additionalWork,
  selectedId,
  onSelect,
  onOpenReview,
  onOpenDispute,
  onGoBackup,
  onResolveAddon,
}: {
  commitments: NearwiseState['commitments'];
  additionalWork: NearwiseState['additionalWork'];
  selectedId: string;
  onSelect: (id: string) => void;
  onOpenReview: (id: string) => void;
  onOpenDispute: (id: string) => void;
  onGoBackup: () => void;
  onResolveAddon: (id: string, approve: boolean) => void;
}) {
  const active = commitments.find((c) => c.id === selectedId) ?? commitments[0];
  const pendingAddons = additionalWork.filter(
    (a) => a.commitmentId === active.id && a.status === 'Pending',
  );

  return (
    <div className="flex flex-col gap-5 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[22px] sm:text-[24px] font-bold text-on-background tracking-[-0.2px]">
          Commitments
        </h1>
        <div
          role="tablist"
          aria-label="Select commitment"
          className="inline-flex rounded-[10px] border border-outline-strong bg-surface p-1 gap-1"
        >
          {commitments.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={c.id === active.id}
              onClick={() => onSelect(c.id)}
              className={`min-h-[36px] px-3.5 py-1 rounded-[6px] text-[13px] font-semibold tabular-nums whitespace-nowrap transition-colors ${
                c.id === active.id
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {c.id}
            </button>
          ))}
        </div>
      </div>

      {/* Main commitment card */}
      <article className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
              {active.id} · {active.category}
              {active.linkedFromId ? ` · Linked from ${active.linkedFromId}` : ''}
            </span>
            <h2 className="text-[18px] sm:text-[20px] font-semibold text-on-surface mt-0.5">
              {active.title}
            </h2>
            <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
              {active.providerName} · {active.slotWindow}
            </p>
          </div>
          <StatusBadge
            tone={
              active.status === 'Closed'
                ? 'primary'
                : active.status === 'Provider cancelled'
                  ? 'warning'
                  : 'positive'
            }
          >
            {active.status}
          </StatusBadge>
        </div>

        {active.status === 'Provider cancelled' ? (
          <div className="bg-warning-container border border-terracotta rounded-[8px] p-4 flex flex-col gap-3">
            <p className="text-[13px] text-on-warning-container tabular-nums">
              {active.cancellationNote}
            </p>
            <button
              type="button"
              onClick={onGoBackup}
              className="w-full sm:w-auto sm:self-start inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold hover:bg-primary transition-colors"
            >
              Review backup offer
            </button>
          </div>
        ) : (
          <>
            <div className="bg-surface-subtle rounded-[8px] p-3.5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <p className="text-[12px] font-semibold text-on-surface-muted">Locked</p>
                <p className="text-[15px] font-semibold text-on-surface tabular-nums mt-0.5">
                  {formatINR(active.lockedAmount)}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-on-surface-muted">Addition</p>
                <p className="text-[15px] font-semibold text-on-surface tabular-nums mt-0.5">
                  {formatINR(active.additionAmount)}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-on-surface-muted">Final</p>
                <p className="text-[15px] font-semibold text-primary tabular-nums mt-0.5">
                  {formatINR(active.finalAmount)}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-semibold text-on-surface-muted">Variance</p>
                <p className="text-[15px] font-semibold text-primary tabular-nums mt-0.5">
                  {formatINR(active.varianceAmount)}
                </p>
              </div>
            </div>

            {pendingAddons.map((addon) => (
              <div
                key={addon.id}
                className="bg-warning-container border border-terracotta rounded-[8px] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[13px] font-semibold text-on-warning-container">
                    Pending add-on: {formatINR(addon.amount)}
                  </p>
                  <p className="text-[12px] text-on-warning-container">{addon.reason}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onResolveAddon(addon.id, true)}
                    className="min-h-[38px] px-3 rounded-[6px] bg-primary-action text-on-primary-action text-[12px] font-semibold"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => onResolveAddon(addon.id, false)}
                    className="min-h-[38px] px-3 rounded-[6px] bg-surface border border-outline-strong text-[12px] font-semibold"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => onOpenReview(active.id)}
                disabled={Boolean(active.reviewed)}
                className={`flex-1 min-h-[44px] px-5 py-2 rounded-[8px] text-[14px] font-semibold transition-colors ${
                  active.reviewed
                    ? 'bg-positive-container text-on-positive-container border border-outline cursor-default'
                    : 'bg-primary-action text-on-primary-action hover:bg-primary'
                }`}
              >
                {active.reviewed ? 'Review submitted' : 'Leave review'}
              </button>
              <button
                type="button"
                onClick={() => onOpenDispute(active.id)}
                className="flex-1 min-h-[44px] px-5 py-2 rounded-[8px] bg-surface text-on-surface border border-outline-strong text-[14px] font-semibold hover:bg-surface-subtle transition-colors"
              >
                Report a discrepancy
              </button>
            </div>
          </>
        )}
      </article>

      {/* Append-only Event Timeline */}
      <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-3">
        <h2 className="text-[16px] font-semibold text-on-surface tabular-nums">
          Timeline ({active.timeline.length} events)
        </h2>
        <ol className="flex flex-col divide-y divide-outline">
          {active.timeline.map((ev) => (
            <li key={ev.id} className="py-2.5 first:pt-0 last:pb-0">
              <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
                {ev.timestamp} · {ev.actor} ({ev.channel})
              </p>
              <p
                className={`text-[14px] mt-0.5 tabular-nums ${
                  ev.highlight ? 'font-semibold text-primary' : 'text-on-surface'
                }`}
              >
                {ev.description}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Backup Provider Status (matches Backup_Provider_Status__Mobile_.html)       */
/* -------------------------------------------------------------------------- */
function BackupStatusSection({
  offer,
  onSetState,
  onApprove,
  onDecline,
  onBackToCommitment,
}: {
  offer: NearwiseState['backupOffer'];
  onSetState: (s: BackupState) => void;
  onApprove: () => void;
  onDecline: () => void;
  onBackToCommitment: () => void;
}) {
  const tabs: { key: BackupState; label: string }[] = [
    { key: 'awaiting', label: 'Awaiting approval' },
    { key: 'searching', label: 'Searching' },
    { key: 'approved', label: 'Approved (NW-1044)' },
    { key: 'none', label: 'No backup' },
  ];

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToCommitment}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-on-surface hover:text-primary"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="tabular-nums">NW-1043 Backup</span>
        </button>
        <StatusBadge tone="warning">Provider cancelled</StatusBadge>
      </div>

      <div>
        <p className="text-[12px] font-semibold text-on-surface-muted tabular-nums">
          Sun 20 Dec, 15:45
        </p>
        <h1 className="text-[22px] sm:text-[24px] font-bold text-on-background tracking-[-0.2px] mt-0.5">
          Backup provider status
        </h1>
      </div>

      {/* State switcher */}
      <div
        role="tablist"
        aria-label="Backup state"
        className="grid grid-cols-2 sm:grid-cols-4 gap-1 bg-surface border border-outline rounded-[10px] p-1"
      >
        {tabs.map((t) => {
          const active = offer.state === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSetState(t.key)}
              className={`min-h-[38px] px-2.5 py-1.5 rounded-[6px] text-[12px] font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-muted hover:text-on-surface'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {offer.state === 'awaiting' && (
        <article className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-on-surface">
                {offer.providerName} accepted ({offer.responseMinutes} min)
              </h2>
              <p className="text-[13px] text-on-surface-muted tabular-nums mt-0.5">
                {offer.providerLaneSummary} · {offer.providerReliabilitySummary}
              </p>
            </div>
            <StatusBadge tone="warning">Backup offered</StatusBadge>
          </div>

          <div className="bg-warning-container border border-terracotta rounded-[8px] p-4 flex flex-col gap-1">
            <p className="text-[13px] font-semibold text-on-warning-container tabular-nums">
              Quote {formatINR(offer.quotedAmount)} (differs from original{' '}
              {formatINR(offer.originalAmount)})
            </p>
            <p className="text-[13px] text-on-warning-container tabular-nums">
              Proposed slot: {offer.proposedSlot} (original was {offer.originalSlot}). Never
              substituted without your approval.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={onApprove}
              className="flex-1 min-h-[44px] px-5 py-2 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold tabular-nums hover:bg-primary transition-colors"
            >
              Approve replacement ({formatINR(offer.quotedAmount)})
            </button>
            <button
              type="button"
              onClick={onDecline}
              className="sm:w-auto w-full min-h-[44px] px-5 py-2 rounded-[8px] bg-surface text-on-surface border border-outline-strong text-[14px] font-semibold hover:bg-surface-subtle transition-colors"
            >
              Decline
            </button>
          </div>
        </article>
      )}

      {offer.state === 'searching' && (
        <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-2">
          <h2 className="text-[16px] font-semibold text-on-surface">Searching backup bench</h2>
          <p className="text-[13px] text-on-surface-muted tabular-nums">
            Elapsed: {offer.elapsedMinutes} min since 15:02. Contacting verified electricians in
            Lanes 3 and 5.
          </p>
        </section>
      )}

      {offer.state === 'approved' && (
        <section className="bg-positive-container border border-outline rounded-[12px] p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-on-positive-container" aria-hidden="true" />
            <h2 className="text-[16px] font-semibold text-on-positive-container tabular-nums">
              NW-1044 Scheduled
            </h2>
          </div>
          <p className="text-[13px] text-on-positive-container tabular-nums">
            {offer.providerName} locked at {formatINR(offer.quotedAmount)} for {offer.proposedSlot}.
            Linked to NW-1043 (stays Provider cancelled).
          </p>
        </section>
      )}

      {offer.state === 'none' && (
        <section className="bg-surface border border-outline rounded-[12px] p-5 flex flex-col gap-4">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-[16px] font-semibold text-on-surface">No backup found</h2>
              <p className="text-[13px] text-on-surface-muted mt-1">
                No verified backup electrician is available for Mon 21 Dec. Operations support will
                contact you within 30 minutes.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSetState('searching')}
            className="w-full sm:w-auto sm:self-start min-h-[44px] px-5 py-2 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold"
          >
            Contact operations support
          </button>
        </section>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Modals                                                                      */
/* -------------------------------------------------------------------------- */
function NewEnquiryModal({
  open,
  defaultLane,
  targetProvider,
  onClose,
  onSubmit,
}: {
  open: boolean;
  defaultLane: string;
  targetProvider: Provider | null;
  onClose: () => void;
  onSubmit: (payload: {
    category: TradeCategory;
    title: string;
    description: string;
    lane: string;
    preferredWindow: string;
    targetProviderId?: string;
  }) => void;
}) {
  const [category, setCategory] = useState<TradeCategory>(targetProvider?.trade || 'Plumbing');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lane, setLane] = useState(defaultLane);
  const [preferredWindow, setPreferredWindow] = useState('Mon 21 Dec, 10:00–12:00');

  React.useEffect(() => {
    if (open) {
      setCategory(targetProvider?.trade || 'Plumbing');
      setLane(defaultLane);
      setTitle('');
      setDescription('');
    }
  }, [open, targetProvider, defaultLane]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    onSubmit({
      category,
      title,
      description,
      lane,
      preferredWindow,
      targetProviderId: targetProvider?.id,
    });
  };

  return (
    <ModalDialog
      open={open}
      title="New service enquiry"
      subtitle={
        targetProvider
          ? `Direct request to ${targetProvider.name} (not a booking yet)`
          : 'Verified pros in your lane submit itemised quotes before any price locks'
      }
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TradeCategory)}
              className="min-h-[42px] bg-surface-subtle border border-outline rounded-[8px] px-3 text-[14px] font-normal"
            >
              <option value="Plumbing">Plumbing</option>
              <option value="Electrical">Electrical</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
            Lane
            <select
              value={lane}
              onChange={(e) => setLane(e.target.value)}
              className="min-h-[42px] bg-surface-subtle border border-outline rounded-[8px] px-3 text-[14px] font-normal"
            >
              <option value="Lane 3">Lane 3</option>
              <option value="Lane 4">Lane 4</option>
              <option value="Lane 5">Lane 5</option>
              <option value="Lane 6">Lane 6</option>
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
          Short title
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Bathroom flush valve leak"
            className="min-h-[42px] bg-surface border border-outline-strong rounded-[8px] px-3 text-[14px] font-normal"
          />
        </label>

        <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
          Issue description
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe symptoms, shutoff status, and parts if known."
            className="bg-surface border border-outline-strong rounded-[8px] p-3 text-[14px] font-normal"
          />
        </label>

        <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
          Preferred two-hour window
          <select
            value={preferredWindow}
            onChange={(e) => setPreferredWindow(e.target.value)}
            className="min-h-[42px] bg-surface-subtle border border-outline rounded-[8px] px-3 text-[14px] font-normal"
          >
            <option>Sun 20 Dec, 17:00–19:00</option>
            <option>Mon 21 Dec, 10:00–12:00</option>
            <option>Mon 21 Dec, 14:00–16:00</option>
            <option>Tue 22 Dec, 09:00–11:00</option>
          </select>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-[8px] border border-outline-strong text-[14px] font-semibold text-on-surface"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-[42px] px-5 rounded-[8px] bg-primary-action text-on-primary-action text-[14px] font-semibold hover:bg-primary"
          >
            Submit enquiry
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function ReviewModal({
  open,
  commitmentId,
  onClose,
  onSubmit,
}: {
  open: boolean;
  commitmentId: string;
  onClose: () => void;
  onSubmit: (
    outcome: 'Arrived on time' | 'Slightly late' | 'Price matched quote',
    text: string,
  ) => void;
}) {
  const [outcome, setOutcome] = useState<'Arrived on time' | 'Slightly late' | 'Price matched quote'>(
    'Arrived on time',
  );
  const [text, setText] = useState('Work completed cleanly and invoice matched approved total.');

  return (
    <ModalDialog
      open={open}
      title={`Verified feedback · ${commitmentId}`}
      subtitle="Nearwise records factual arrival and pricing outcomes (no star ratings)."
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(outcome, text.trim());
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-wrap gap-2">
          {(['Arrived on time', 'Slightly late', 'Price matched quote'] as const).map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setOutcome(opt)}
              className={`min-h-[38px] px-3 rounded-[8px] border text-[13px] font-semibold ${
                outcome === opt
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-subtle text-on-surface border-outline'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
          Factual note
          <textarea
            rows={3}
            required
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="bg-surface border border-outline-strong rounded-[8px] p-3 text-[14px] font-normal"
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
            Post verified note
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

function DisputeModal({
  open,
  commitmentId,
  onClose,
  onSubmit,
}: {
  open: boolean;
  commitmentId: string;
  onClose: () => void;
  onSubmit: (category: string, description: string, amount: number) => void;
}) {
  const [category, setCategory] = useState('Invoice mismatch');
  const [amount, setAmount] = useState('300');
  const [description, setDescription] = useState('');

  return (
    <ModalDialog
      open={open}
      title={`Report a discrepancy · ${commitmentId}`}
      subtitle="Escalates directly to Kochi Operations with the immutable commitment timeline."
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(category, description.trim() || 'Invoice discrepancy flagged', Number(amount) || 0);
        }}
        className="flex flex-col gap-4"
      >
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
            Issue type
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="min-h-[42px] bg-surface-subtle border border-outline rounded-[8px] px-3 text-[14px] font-normal"
            >
              <option>Invoice mismatch</option>
              <option>Unapproved add-on</option>
              <option>Late arrival</option>
              <option>Workmanship issue</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
            Amount in question (₹)
            <input
              type="number"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="min-h-[42px] bg-surface border border-outline-strong rounded-[8px] px-3 text-[14px] tabular-nums font-normal"
            />
          </label>
        </div>

        <label className="flex flex-col gap-1 text-[13px] font-semibold text-on-surface">
          Details
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what differed from the locked quote or approved add-on."
            className="bg-surface border border-outline-strong rounded-[8px] p-3 text-[14px] font-normal"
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
            Submit to operations
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
