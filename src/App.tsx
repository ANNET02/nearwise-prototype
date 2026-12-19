import React, { useMemo, useState } from 'react';
import type {
  AppRole,
  OperationsRoute,
  ProviderRoute,
  ResidentRoute,
} from './types';
import { useNearwiseStore } from './state/useNearwiseStore';
import {
  OPERATIONS_NAV,
  PROVIDER_NAV,
  RESIDENT_NAV,
  ShellLayout,
} from './components/shared/ShellLayout';
import { ResidentViews } from './components/resident/ResidentViews';
import { ProviderViews } from './components/provider/ProviderViews';
import { OperationsViews } from './components/operations/OperationsViews';
import { LandingPage } from './landing/LandingPage';
import { DesignSystemReference } from './landing/DesignSystemReference';
import { LandingProvider, type CoverageLane } from './landing/LandingContext';
import { ProviderOnboarding } from './onboarding/ProviderOnboarding';

type Screen = 'landing' | 'workspace' | 'onboarding' | 'design-system';

export default function App() {
  const store = useNearwiseStore();
  const { state } = store;

  const [screen, setScreen] = useState<Screen>('landing');
  const [role, setRole] = useState<AppRole>('resident');
  const [residentRoute, setResidentRoute] = useState<ResidentRoute>('overview');
  const [providerRoute, setProviderRoute] = useState<ProviderRoute>('overview');
  const [operationsRoute, setOperationsRoute] = useState<OperationsRoute>('overview');

  const [selectedProviderId, setSelectedProviderId] = useState<string | null>(null);
  const [selectedCommitmentId, setSelectedCommitmentId] = useState<string>('NW-1042');
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string>('NW-1042');

  const goTo = (next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0 });
  };

  const openWorkspace = (nextRole: AppRole) => {
    setRole(nextRole);
    goTo('workspace');
  };

  // Landing page coverage list is derived from the same lane data the workspaces use.
  const coverageLanes: CoverageLane[] = useMemo(
    () =>
      state.laneCoverage.map((l) => ({
        lane: l.lane as CoverageLane['lane'],
        title: l.isUnderserved ? `${l.lane} · Underserved` : l.lane,
        detail: l.gapNote,
        status: !l.isUnderserved
          ? 'Full coverage'
          : l.totalProviders === 0
            ? 'Needs provider'
            : 'No backup',
        underserved: l.isUnderserved,
      })),
    [state.laneCoverage],
  );

  const landingApi = {
    setView: (view: 'dashboard' | 'backup' | 'design-system') => {
      if (view === 'design-system') return goTo('design-system');
      setResidentRoute(view === 'backup' ? 'backup-requests' : 'overview');
      openWorkspace('resident');
    },
    openDiscovery: ({ lane }: { category?: string; lane?: string }) => {
      if (lane && lane !== 'all') store.setResidentLane(lane);
      setSelectedProviderId(null);
      setResidentRoute('find-providers');
      openWorkspace('resident');
    },
    openProviderProfile: (providerId: string) => {
      setSelectedProviderId(providerId);
      setResidentRoute('find-providers');
      openWorkspace('resident');
    },
    openWorkspace: (r: 'provider' | 'operations') => openWorkspace(r),
    startOnboarding: () => goTo('onboarding'),
    coverageLanes,
  };

  const navItems = useMemo(() => {
    if (role === 'resident') {
      const pendingBackups = state.backupOffer.state === 'awaiting' ? 1 : 0;
      const openQuotes = state.quotations.filter((q) => q.status === 'Open').length;
      return RESIDENT_NAV.map((item) => {
        if (item.id === 'backup-requests' && pendingBackups > 0) {
          return { ...item, badgeCount: pendingBackups };
        }
        if (item.id === 'quotations' && openQuotes > 0) {
          return { ...item, badgeCount: openQuotes };
        }
        return item;
      });
    }
    if (role === 'provider') {
      const openEnq = state.enquiries.filter((e) => e.status !== 'Closed').length;
      return PROVIDER_NAV.map((item) =>
        item.id === 'enquiries' && openEnq > 0 ? { ...item, badgeCount: openEnq } : item,
      );
    }
    const pendingVer = state.verificationQueue.filter((v) => v.status === 'Pending').length;
    const openDisputes = state.disputes.filter((d) => d.status !== 'Resolved').length;
    return OPERATIONS_NAV.map((item) => {
      if (item.id === 'provider-verification' && pendingVer > 0) {
        return { ...item, badgeCount: pendingVer };
      }
      if (item.id === 'disputes' && openDisputes > 0) {
        return { ...item, badgeCount: openDisputes };
      }
      return item;
    });
  }, [role, state.backupOffer.state, state.quotations, state.enquiries, state.verificationQueue, state.disputes]);

  const activeRoute =
    role === 'resident'
      ? residentRoute
      : role === 'provider'
        ? providerRoute
        : operationsRoute;

  const handleNavigate = (id: string) => {
    if (role === 'resident') {
      if (id === 'find-providers') setSelectedProviderId(null);
      setResidentRoute(id as ResidentRoute);
    } else if (role === 'provider') {
      setProviderRoute(id as ProviderRoute);
    } else {
      setOperationsRoute(id as OperationsRoute);
    }
  };

  if (screen === 'design-system') {
    return <DesignSystemReference onBack={() => goTo('landing')} />;
  }

  if (screen === 'landing') {
    return (
      <LandingProvider value={landingApi}>
        <LandingPage />
      </LandingProvider>
    );
  }

  if (screen === 'onboarding') {
    return (
      <div className="min-h-screen bg-background text-on-background">
        <header className="bg-surface border-b border-outline sticky top-0 z-20">
          <div className="max-w-[1100px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => goTo('landing')}
              className="flex items-center gap-2 text-[16px] font-semibold text-on-surface"
            >
              <span className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center font-bold">
                N
              </span>
              Nearwise
            </button>
            <div className="flex items-center gap-3">
              <span className="text-[12px] font-semibold text-on-surface-muted bg-surface-subtle border border-outline px-2.5 py-1 rounded">
                Prototype data
              </span>
              <button
                type="button"
                onClick={() => {
                  setOperationsRoute('provider-verification');
                  openWorkspace('operations');
                }}
                className="min-h-[40px] px-4 rounded-[8px] border border-outline-strong bg-surface text-[13px] font-semibold text-primary hover:bg-surface-subtle"
              >
                See it in the Ops queue
              </button>
            </div>
          </div>
        </header>
        <main className="max-w-[1100px] mx-auto px-6 py-8 flex flex-col gap-6">
          <ProviderOnboarding
            state={state}
            onSetView={store.setOnboardingView}
            onInspectStep={store.inspectOnboardingStep}
            onUpdateReference={store.updateOnboardingReference}
            onSubmitOnboarding={store.submitOnboarding}
          />
        </main>
        {store.toast && (
          <div
            role="status"
            className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-primary-action text-on-primary-action text-[13px] font-semibold px-4 py-2.5 rounded-[8px] shadow-lg"
          >
            {store.toast}
          </div>
        )}
      </div>
    );
  }

  return (
    <ShellLayout
      role={role}
      onRoleChange={setRole}
      navItems={navItems}
      activeRoute={activeRoute}
      onNavigate={handleNavigate}
      locality={state.locality}
      onLocalityChange={store.setLocality}
      toast={store.toast}
      onDismissToast={store.dismissToast}
      onHome={() => goTo('landing')}
    >
      {role === 'resident' && (
        <ResidentViews
          state={state}
          route={residentRoute}
          onNavigate={setResidentRoute}
          onSwitchRole={setRole}
          selectedProviderId={selectedProviderId}
          onSelectProvider={setSelectedProviderId}
          selectedCommitmentId={selectedCommitmentId}
          onSelectCommitment={setSelectedCommitmentId}
          selectedEnquiryId={selectedEnquiryId}
          onSelectEnquiry={setSelectedEnquiryId}
          actions={{
            toggleSaveProvider: store.toggleSaveProvider,
            approveBackupOffer: store.approveBackupOffer,
            declineBackupOffer: store.declineBackupOffer,
            setBackupPreviewState: store.setBackupPreviewState,
            submitEnquiry: store.submitEnquiry,
            acceptQuotation: store.acceptQuotation,
            submitReview: store.submitReview,
            reportDiscrepancy: store.reportDiscrepancy,
            resolveAdditionalWork: store.resolveAdditionalWork,
            setResidentLane: store.setResidentLane,
            resetPrototypeData: store.resetPrototypeData,
          }}
        />
      )}

      {role === 'provider' && (
        <ProviderViews
          state={state}
          route={providerRoute}
          onNavigate={setProviderRoute}
          actions={{
            submitQuotation: store.submitQuotation,
            updateCommitmentStatus: store.updateCommitmentStatus,
            requestAdditionalWork: store.requestAdditionalWork,
            toggleProviderLane: store.toggleProviderLane,
            toggleProviderTodayAvailability: store.toggleProviderTodayAvailability,
          }}
        />
      )}

      {role === 'operations' && (
        <OperationsViews
          state={state}
          route={operationsRoute}
          onNavigate={setOperationsRoute}
          onOpenApplication={() => goTo('onboarding')}
          actions={{
            updateVerificationQueueItem: store.updateVerificationQueueItem,
            toggleProviderSuspension: store.toggleProviderSuspension,
            setBackupPreviewState: store.setBackupPreviewState,
            resolveDispute: store.resolveDispute,
          }}
        />
      )}
    </ShellLayout>
  );
}
