import React, { createContext, useContext } from 'react';
import type { LaneId, ServiceCategory } from './types';

export interface CoverageLane {
  lane: Exclude<LaneId, 'all'>;
  title: string;
  detail: string;
  status: 'Full coverage' | 'No backup' | 'Needs provider';
  underserved: boolean;
}

export interface LandingApi {
  /** 'dashboard' opens the resident overview, 'backup' the backup requests, 'design-system' the reference page. */
  setView: (view: 'dashboard' | 'backup' | 'design-system') => void;
  openDiscovery: (opts: { category?: ServiceCategory | 'All'; lane?: LaneId }) => void;
  openProviderProfile: (providerId: string) => void;
  openWorkspace: (role: 'provider' | 'operations') => void;
  startOnboarding: () => void;
  coverageLanes: CoverageLane[];
}

const LandingCtx = createContext<LandingApi | null>(null);

export function LandingProvider({ value, children }: { value: LandingApi; children: React.ReactNode }) {
  return <LandingCtx.Provider value={value}>{children}</LandingCtx.Provider>;
}

export function useLanding(): LandingApi {
  const v = useContext(LandingCtx);
  if (!v) throw new Error('useLanding must be used inside <LandingProvider>');
  return v;
}
