import React, { useState } from 'react';
import {
  Ban,
  Clock,
  Lock,
  MapPin,
  Search,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useLanding } from './LandingContext';
import type { LaneId, ServiceCategory } from './types';
import { StatusChip } from './ui';

export function LandingPage() {
  const { setView, openDiscovery, openProviderProfile, startOnboarding, coverageLanes, openWorkspace } = useLanding();
  const [locality, setLocality] = useState<LaneId>('all');
  const [trade, setTrade] = useState<ServiceCategory>('Plumbing');
  const [becomeProviderOpen, setBecomeProviderOpen] = useState(false);
  const [providerName, setProviderName] = useState('');
  const [providerTrade, setProviderTrade] = useState<ServiceCategory>('Plumbing');
  const [providerLane, setProviderLane] = useState('Lane 6');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    openDiscovery({ category: trade, lane: locality });
  };

  const handleProviderApply = (e: React.FormEvent) => {
    e.preventDefault();
    setBecomeProviderOpen(false);
    setProviderName('');
    startOnboarding();
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-background text-on-background">
      {/* Top Site Navigation */}
      <header className="bg-surface border-b border-outline sticky top-0 z-20">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-8 min-w-0">
            <a
              href="#top"
              className="flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <span className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center font-bold text-title-md">
                N
              </span>
              <span className="text-title-md text-on-surface">Nearwise</span>
            </a>
            <span className="hidden sm:inline-flex text-label-md text-on-surface-muted bg-surface-subtle border border-outline px-2 py-0.5 rounded-sm whitespace-nowrap">
              Prototype · sample data
            </span>
            <nav
              aria-label="Site navigation"
              className="hidden md:flex items-center gap-6"
            >
              <a
                href="#ledger"
                className="text-label-lg text-on-surface-muted hover:text-on-surface whitespace-nowrap shrink-0 transition-colors"
              >
                How it works
              </a>
              <a
                href="#reliability-example"
                className="text-label-lg text-on-surface-muted hover:text-on-surface whitespace-nowrap shrink-0 transition-colors"
              >
                Reliability record
              </a>
              <a
                href="#coverage"
                className="text-label-lg text-on-surface-muted hover:text-on-surface whitespace-nowrap shrink-0 transition-colors"
              >
                Coverage
              </a>
              <a
                href="#provider-benefits"
                className="text-label-lg text-on-surface-muted hover:text-on-surface whitespace-nowrap shrink-0 transition-colors"
              >
                For providers
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openWorkspace('provider')}
              className="hidden lg:inline-flex text-label-lg text-on-surface-muted hover:text-on-surface px-2 whitespace-nowrap"
            >
              Provider view
            </button>
            <button
              type="button"
              onClick={() => openWorkspace('operations')}
              className="hidden lg:inline-flex text-label-lg text-on-surface-muted hover:text-on-surface px-2 whitespace-nowrap"
            >
              Ops view
            </button>
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className="hidden sm:inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded bg-surface text-primary border border-outline-strong hover:bg-surface-subtle transition-colors text-label-lg whitespace-nowrap shrink-0"
            >
              Open dashboard
            </button>
            <button
              type="button"
              onClick={() => openDiscovery({ category: 'All', lane: 'all' })}
              className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded bg-primary-action text-on-primary-action hover:bg-primary transition-colors text-label-lg whitespace-nowrap shrink-0"
            >
              Find a local provider
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-surface border-b border-outline">
          <div className="max-w-[1200px] mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-2 text-label-md">
                <span className="inline-flex items-center gap-1.5 text-on-positive-container bg-positive-container px-2.5 py-1 rounded-sm">
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Kochi, Kerala · Plumbing &amp; Electrical</span>
                </span>
                <span className="text-on-surface-muted">·</span>
                <span className="text-on-surface-muted">Cleaning coming soon</span>
              </div>

              <div className="flex flex-col gap-3">
                <h1 className="text-display-md-mobile sm:text-display-md text-on-background text-balance">
                  Plumbers and electricians in your neighbourhood who show up, at the price they quoted.
                </h1>
                <p className="text-body-lg text-on-surface-muted max-w-prose">
                  No ads, no paid placement, and no star ratings. Every job is tracked as a shared commitment from enquiry to final invoice, with 90-day reliability measured from recorded events.
                </p>
              </div>

              {/* Locality Selector & Service Search */}
              <form
                id="search-bar"
                onSubmit={handleSearch}
                className="bg-background border border-outline rounded-md p-3 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-4 flex flex-col gap-1">
                  <label
                    htmlFor="landing-locality"
                    className="text-label-md text-on-surface-muted"
                  >
                    Locality &amp; lane
                  </label>
                  <select
                    id="landing-locality"
                    value={locality}
                    onChange={(e) => setLocality(e.target.value as LaneId)}
                    className="w-full min-h-[44px] bg-surface border border-outline-strong rounded px-3 py-2 text-body-md text-on-surface focus:border-primary"
                  >
                    <option value="all">Sunrise Nagar · Lanes 3–6</option>
                    <option value="Lane 3">Sunrise Nagar · Lane 3</option>
                    <option value="Lane 4">Sunrise Nagar · Lane 4</option>
                    <option value="Lane 5">Sunrise Nagar · Lane 5</option>
                    <option value="Lane 6">Sunrise Nagar · Lane 6</option>
                  </select>
                </div>
                <div className="md:col-span-5 flex flex-col gap-1">
                  <label
                    htmlFor="landing-trade"
                    className="text-label-md text-on-surface-muted"
                  >
                    Service needed
                  </label>
                  <select
                    id="landing-trade"
                    value={trade}
                    onChange={(e) => setTrade(e.target.value as ServiceCategory)}
                    className="w-full min-h-[44px] bg-surface border border-outline-strong rounded px-3 py-2 text-body-md text-on-surface focus:border-primary"
                  >
                    <option value="Plumbing">Plumbing (e.g. leaking tap, pipework)</option>
                    <option value="Electrical">Electrical (e.g. MCB, fan regulator)</option>
                    <option value="Cleaning" disabled>
                      Home cleaning (coming soon)
                    </option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded bg-primary-action text-on-primary-action hover:bg-primary transition-colors text-label-lg whitespace-nowrap"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Search</span>
                  </button>
                </div>
              </form>

              {/* Primary & Secondary Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openDiscovery({ category: 'All', lane: 'all' })}
                  className="inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded bg-primary-action text-on-primary-action hover:bg-primary transition-colors text-label-lg whitespace-nowrap"
                >
                  Find a local provider
                </button>
                <button
                  type="button"
                  onClick={() => setBecomeProviderOpen(true)}
                  className="inline-flex items-center justify-center min-h-[44px] px-6 py-2 rounded bg-surface text-primary border border-outline-strong hover:bg-surface-subtle transition-colors text-label-lg whitespace-nowrap"
                >
                  Become a provider
                </button>
                <button
                  type="button"
                  onClick={() => setView('dashboard')}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded text-primary hover:bg-surface-subtle transition-colors text-label-lg whitespace-nowrap"
                >
                  View resident dashboard
                </button>
              </div>
            </div>

            {/* Hero Right Snapshot Card */}
            <aside className="lg:col-span-4 bg-background border border-outline rounded-md p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label-md text-on-surface-muted">
                  Sunrise Nagar · Last 90 days
                </span>
                <StatusChip status="Live ledger" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-surface border border-outline rounded p-3 flex flex-col gap-1">
                  <span className="text-headline-md text-on-surface tabular-nums">54 / 62</span>
                  <span className="text-body-sm text-on-surface-muted">Jobs completed</span>
                </div>
                <div className="bg-surface border border-outline rounded p-3 flex flex-col gap-1">
                  <span className="text-headline-md text-on-surface tabular-nums">88%</span>
                  <span className="text-body-sm text-on-surface-muted">Quote accuracy</span>
                </div>
                <div className="bg-surface border border-outline rounded p-3 flex flex-col gap-1">
                  <span className="text-headline-md text-on-surface tabular-nums">47 min</span>
                  <span className="text-body-sm text-on-surface-muted">Median response</span>
                </div>
                <div className="bg-surface border border-outline rounded p-3 flex flex-col gap-1">
                  <span className="text-headline-md text-on-surface tabular-nums">3 / 4</span>
                  <span className="text-body-sm text-on-surface-muted">Backups accepted</span>
                </div>
              </div>
              <p className="text-body-sm text-on-surface-muted">
                16 verified providers across plumbing (8) and electrical (8). All metrics derived from recorded commitment events.
              </p>
            </aside>
          </div>
        </section>

        {/* How the Commitment Ledger Works */}
        <section id="ledger" className="max-w-[1200px] mx-auto px-6 py-12 flex flex-col gap-6">
          <div className="flex flex-col gap-1 max-w-prose">
            <h2 className="text-headline-lg text-on-background">
              How the commitment ledger works
            </h2>
            <p className="text-body-md text-on-surface-muted">
              Every enquiry, quote, arrival confirmation, additional work approval, and final invoice is recorded as an append-only timeline entry with timestamp, actor, and source.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-stretch">
            <article className="bg-surface border border-outline rounded-md p-6 flex flex-col gap-2 h-full">
              <span className="self-start px-2.5 py-1 rounded-sm bg-surface-subtle text-on-surface border border-outline text-label-md">
                1. Enquiry &amp; Quoted
              </span>
              <h3 className="text-title-md text-on-surface">Itemised neighbourhood quotes</h3>
              <p className="text-body-sm text-on-surface-muted">
                Describe the issue once. Verified providers in your lane submit labour, materials, and other costs before you choose.
              </p>
            </article>

            <article className="bg-surface border border-outline rounded-md p-6 flex flex-col gap-2 h-full">
              <span className="self-start px-2.5 py-1 rounded-sm bg-positive-container text-on-positive-container text-label-md">
                2. Accepted (price locked)
              </span>
              <h3 className="text-title-md text-on-surface">Immutable price &amp; slot</h3>
              <p className="text-body-sm text-on-surface-muted">
                Accepting locks the quote and confirms the two-hour arrival window. Neither side can quietly alter the agreed amount.
              </p>
            </article>

            <article className="bg-surface border border-outline rounded-md p-6 flex flex-col gap-2 h-full">
              <span className="self-start px-2.5 py-1 rounded-sm bg-positive-container text-on-positive-container text-label-md">
                3. Arrived &amp; Work started
              </span>
              <h3 className="text-title-md text-on-surface">One-time arrival code</h3>
              <p className="text-body-sm text-on-surface-muted">
                Arrival is confirmed at the door with a one-time code. Extra work discovered on site requires your explicit approval first.
              </p>
            </article>

            <article className="bg-surface border border-outline rounded-md p-6 flex flex-col gap-2 h-full">
              <span className="self-start px-2.5 py-1 rounded-sm bg-primary text-on-primary text-label-md">
                4. Completion confirmed
              </span>
              <h3 className="text-title-md text-on-surface">Invoice &amp; variance check</h3>
              <p className="text-body-sm text-on-surface-muted">
                You confirm completion before the commitment closes. Final invoice shows locked quote, approved additions, and variance.
              </p>
            </article>
          </div>
        </section>

        {/* How Quotes Lock & How Backup Works */}
        <section className="bg-surface border-y border-outline">
          <div className="max-w-[1200px] mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <article className="bg-background border border-outline rounded-md p-6 flex flex-col gap-4 h-full justify-between">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-headline-md text-on-surface">How quotes lock</h2>
                    <p className="text-body-sm text-on-surface-muted mt-1">
                      Example from commitment NW-1042 (Rajan K.)
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-positive-container text-on-positive-container text-label-md shrink-0">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Price locked</span>
                  </span>
                </div>
                <p className="text-body-md text-on-surface-muted">
                  An accepted quote cannot be edited. If the job needs extra parts or work on site, the provider submits an additional work request that you approve or decline before it is billed.
                </p>
              </div>
              <div className="bg-surface border border-outline rounded p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-body-md text-on-surface-muted">
                    Locked quote (labour ₹600, materials ₹1,050, other ₹200)
                  </span>
                  <span className="text-label-lg text-on-surface tabular-nums shrink-0">₹1,850</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-body-md text-on-surface-muted">
                    Additional work approved (11:27 by resident)
                  </span>
                  <span className="text-label-lg text-on-surface tabular-nums shrink-0">+ ₹300</span>
                </div>
                <div className="pt-2 border-t border-outline flex items-center justify-between gap-3">
                  <span className="text-title-md text-on-surface">Final invoice · Variance ₹0</span>
                  <span className="text-title-lg text-primary tabular-nums shrink-0">₹2,150</span>
                </div>
              </div>
            </article>

            <article className="bg-background border border-outline rounded-md p-6 flex flex-col gap-4 h-full justify-between">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-headline-md text-on-surface">How backup works</h2>
                    <p className="text-body-sm text-on-surface-muted mt-1">
                      Example from commitment NW-1043 (Electrical)
                    </p>
                  </div>
                  <StatusChip status="Backup offered" />
                </div>
                <p className="text-body-md text-on-surface-muted">
                  When a provider cancels under 24 hours before the slot, it is logged as a late provider cancellation and operations alert the neighbourhood backup bench. Backup providers only take over after you approve their replacement quote.
                </p>
              </div>
              <div className="bg-surface border border-outline rounded p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-body-sm text-on-surface-muted tabular-nums">
                    15:00 · Binu T. cancelled (23h before slot)
                  </span>
                  <StatusChip status="Provider cancelled" />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-body-sm text-on-surface-muted tabular-nums">
                    15:38 · Anil S. accepts backup (38 min response)
                  </span>
                  <span className="text-label-lg text-on-surface tabular-nums shrink-0">₹1,600</span>
                </div>
                <div className="pt-2 border-t border-outline flex items-center justify-between gap-3">
                  <span className="text-body-sm text-on-surface-muted">
                    Awaiting resident approval for Mon 21 Dec, 16:00–18:00.
                  </span>
                  <button
                    type="button"
                    onClick={() => setView('backup')}
                    className="text-label-md text-primary hover:underline whitespace-nowrap shrink-0"
                  >
                    Review offer
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Example Reliability Profile: Rajan K. */}
        <section
          id="reliability-example"
          className="max-w-[1200px] mx-auto px-6 py-12 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1 max-w-prose">
            <h2 className="text-headline-lg text-on-background">Example reliability profile</h2>
            <p className="text-body-md text-on-surface-muted">
              Every metric shows its rolling 90-day period, denominator, and lane breakdown. Lanes with fewer than 10 scheduled jobs show raw counts only.
            </p>
          </div>

          <article className="bg-surface border border-outline rounded-md p-6 flex flex-col gap-6">
            <header className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-outline">
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-headline-md text-on-surface">Rajan K.</h3>
                  <StatusChip status="Verified provider" />
                </div>
                <p className="text-body-md text-on-surface-muted">
                  Plumber · Sunrise Nagar (Lanes 3 &amp; 4) · Rolling 90 days
                </p>
              </div>
              <button
                type="button"
                onClick={() => openProviderProfile('rajan-k')}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded bg-primary-action text-on-primary-action hover:bg-primary transition-colors text-label-lg whitespace-nowrap"
              >
                View Rajan K. profile
              </button>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="bg-surface-subtle rounded p-4 flex flex-col gap-1">
                <span className="text-label-md text-on-surface-muted">Arrived in slot</span>
                <span className="text-headline-md text-on-surface tabular-nums">13 / 14 (93%)</span>
                <span className="text-body-sm text-on-surface-muted">Confirmed by arrival code</span>
              </div>
              <div className="bg-surface-subtle rounded p-4 flex flex-col gap-1">
                <span className="text-label-md text-on-surface-muted">Provider cancellations</span>
                <span className="text-headline-md text-on-surface tabular-nums">1 / 14 (7%)</span>
                <span className="text-body-sm text-on-surface-muted">0 late (&lt;24h notice)</span>
              </div>
              <div className="bg-surface-subtle rounded p-4 flex flex-col gap-1">
                <span className="text-label-md text-on-surface-muted">Price accuracy</span>
                <span className="text-headline-md text-on-surface tabular-nums">12 / 13 (92%)</span>
                <span className="text-body-sm text-on-surface-muted">
                  Within 10% of locked + add-ons
                </span>
              </div>
              <div className="bg-surface-subtle rounded p-4 flex flex-col gap-1">
                <span className="text-label-md text-on-surface-muted">Repeat households</span>
                <span className="text-headline-md text-on-surface tabular-nums">3 / 5 (60%)</span>
                <span className="text-body-sm text-on-surface-muted">Households with 2+ jobs</span>
              </div>
              <div className="bg-surface-subtle rounded p-4 flex flex-col gap-1">
                <span className="text-label-md text-on-surface-muted">Add-on approvals</span>
                <span className="text-headline-md text-on-surface tabular-nums">4 / 4</span>
                <span className="text-body-sm text-on-surface-muted">Approved by residents</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-outline">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded bg-background border border-outline">
                <span className="text-label-lg text-on-surface">Lane 3 record</span>
                <span className="text-body-md text-on-surface-muted tabular-nums">
                  10 scheduled · 9 arrived (90%) · 1 cancellation (10%)
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded bg-background border border-outline">
                <div className="flex items-center gap-2">
                  <span className="text-label-lg text-on-surface">Lane 4 record</span>
                  <span className="text-body-sm text-on-surface-muted">· Limited history</span>
                </div>
                <span className="text-body-md text-on-surface-muted tabular-nums">
                  4 scheduled · 4 arrived
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* Provider Benefits & Neighbourhood Coverage */}
        <section className="bg-surface border-t border-outline">
          <div className="max-w-[1200px] mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div id="provider-benefits" className="lg:col-span-6 flex flex-col gap-4">
              <h2 className="text-headline-lg text-on-background">Why local trades join Nearwise</h2>
              <p className="text-body-md text-on-surface-muted">
                Built for independent plumbers and electricians who win work by turning up on time and quoting honestly—not by buying leads.
              </p>
              <ul className="flex flex-col gap-3">
                <li className="bg-background border border-outline rounded-md p-4 flex items-start gap-3">
                  <Ban className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-title-md text-on-surface">
                      No paid placement or lead bidding
                    </h3>
                    <p className="text-body-sm text-on-surface-muted mt-0.5">
                      Residents discover verified providers in their lane without promoted ads.
                    </p>
                  </div>
                </li>
                <li className="bg-background border border-outline rounded-md p-4 flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-title-md text-on-surface">Fair reliability accounting</h3>
                    <p className="text-body-sm text-on-surface-muted mt-0.5">
                      Resident cancellations never count against your record, and approved add-ons are tracked separately from your locked quote.
                    </p>
                  </div>
                </li>
                <li className="bg-background border border-outline rounded-md p-4 flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <h3 className="text-title-md text-on-surface">Backup bench opportunities</h3>
                    <p className="text-body-sm text-on-surface-muted mt-0.5">
                      Join the backup bench in your lanes to pick up urgent replacements when another provider cancels.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div id="coverage" className="lg:col-span-6 flex flex-col gap-4">
              <h2 className="text-headline-lg text-on-background">Sunrise Nagar coverage</h2>
              <p className="text-body-md text-on-surface-muted">
                Current verified coverage across Lanes 3 to 6 in Kochi. Gaps are shown openly so residents know where backup or primary cover is still being verified.
              </p>
              <div className="bg-background border border-outline rounded-md divide-y divide-outline">
                {coverageLanes.map((lane) => (
                  <button
                    key={lane.lane}
                    type="button"
                    onClick={() => openDiscovery({ lane: lane.lane })}
                    className="w-full text-left p-4 flex items-center justify-between gap-4 hover:bg-surface-subtle transition-colors"
                  >
                    <div>
                      <p className="text-title-md text-on-surface">{lane.title}</p>
                      <p className="text-body-sm text-on-surface-muted mt-0.5">{lane.detail}</p>
                    </div>
                    <StatusChip status={lane.status} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-background border-t border-outline">
        <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-label-lg text-on-surface">Nearwise · Kochi, Kerala</span>
            <span className="text-body-sm text-on-surface-muted">
              Plumbing &amp; Electrical active · Cleaning coming soon
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setView('design-system')}
              className="text-body-sm text-primary hover:underline"
            >
              Design system reference
            </button>
            <span className="text-body-sm text-on-surface-muted tabular-nums">
              Prototype data · Sun 20 Dec 2026, 15:45
            </span>
          </div>
        </div>
      </footer>

      {/* Become a Provider Modal */}
      {becomeProviderOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-background/40 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setBecomeProviderOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="apply-title"
            className="w-full max-w-md bg-surface border border-outline-strong rounded-md p-6 shadow-[0_4px_16px_rgba(25,57,47,0.12)]"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 id="apply-title" className="text-title-lg text-on-surface">
                  Apply as a verified provider
                </h2>
                <p className="text-body-sm text-on-surface-muted mt-1">
                  Only verified providers appear in Sunrise Nagar discovery.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBecomeProviderOpen(false)}
                aria-label="Close application form"
                className="p-1.5 rounded text-on-surface-muted hover:bg-surface-subtle"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <form onSubmit={handleProviderApply} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label htmlFor="apply-name" className="text-label-md text-on-surface-muted">
                  Full name
                </label>
                <input
                  id="apply-name"
                  required
                  value={providerName}
                  onChange={(e) => setProviderName(e.target.value)}
                  placeholder="e.g. Mohan V."
                  className="min-h-[44px] bg-surface border border-outline-strong rounded px-3 text-body-md text-on-surface"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="apply-trade" className="text-label-md text-on-surface-muted">
                    Trade
                  </label>
                  <select
                    id="apply-trade"
                    value={providerTrade}
                    onChange={(e) => setProviderTrade(e.target.value as ServiceCategory)}
                    className="min-h-[44px] bg-surface border border-outline-strong rounded px-3 text-body-md text-on-surface"
                  >
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="apply-lane" className="text-label-md text-on-surface-muted">
                    Primary lane
                  </label>
                  <select
                    id="apply-lane"
                    value={providerLane}
                    onChange={(e) => setProviderLane(e.target.value)}
                    className="min-h-[44px] bg-surface border border-outline-strong rounded px-3 text-body-md text-on-surface"
                  >
                    <option>Lane 3</option>
                    <option>Lane 4</option>
                    <option>Lane 5</option>
                    <option>Lane 6</option>
                  </select>
                </div>
              </div>
              <div className="bg-positive-container rounded p-3 flex items-start gap-2 text-body-sm text-on-positive-container">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Verification checks ID, local trade references, and lane availability before activation.
                </span>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBecomeProviderOpen(false)}
                  className="min-h-[44px] px-4 py-2 rounded bg-surface text-primary border border-outline-strong text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-4 py-2 rounded bg-primary-action text-on-primary-action hover:bg-primary text-label-lg"
                >
                  Submit application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
