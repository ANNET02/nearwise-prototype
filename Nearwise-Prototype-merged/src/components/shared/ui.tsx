import React, { useState } from 'react';
import { X, ShieldCheck, AlertTriangle, MapPin, Wrench } from 'lucide-react';
import type { LaneCoverage, Provider } from '../../types';

export type BadgeTone = 'positive' | 'primary' | 'warning' | 'neutral' | 'error';

export function StatusBadge({
  children,
  tone = 'neutral',
  icon,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  icon?: React.ReactNode;
}) {
  const styles: Record<BadgeTone, string> = {
    positive: 'bg-positive-container text-on-positive-container border border-transparent',
    primary: 'bg-primary text-on-primary border border-transparent',
    warning: 'bg-warning-container text-on-warning-container border border-terracotta',
    neutral: 'bg-surface-subtle text-on-surface-muted border border-outline',
    error: 'bg-error-container text-on-error-container border border-error/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-[4px] text-[12px] leading-[14px] font-semibold tracking-[0.2px] whitespace-nowrap shrink-0 ${styles[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}

export function BrandMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const cls = size === 'sm' ? 'w-7 h-7 text-[14px]' : 'w-8 h-8 text-[16px]';
  return (
    <div
      className={`${cls} rounded-[8px] bg-primary text-on-primary flex items-center justify-center font-bold shrink-0`}
      aria-hidden="true"
    >
      N
    </div>
  );
}

export function ProviderAvatar({
  provider,
  size = 'md',
}: {
  provider: Pick<Provider, 'name' | 'avatarUrl'>;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [failed, setFailed] = useState(false);
  const dims =
    size === 'sm'
      ? 'w-9 h-9 text-[13px]'
      : size === 'lg'
        ? 'w-14 h-14 text-[18px]'
        : 'w-11 h-11 text-[14px]';

  const initials = provider.name
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (provider.avatarUrl && !failed) {
    return (
      <img
        src={provider.avatarUrl}
        alt={provider.name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-[8px] object-cover border border-outline shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-[8px] bg-positive-container text-on-positive-container border border-outline flex items-center justify-center font-bold shrink-0`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function PhotoFrame({
  url,
  label,
}: {
  url: string;
  label: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="aspect-[4/3] rounded-[8px] bg-surface-subtle border border-outline flex flex-col items-center justify-center gap-1.5 p-3 text-center">
        <Wrench className="w-5 h-5 text-primary" aria-hidden="true" />
        <span className="text-[12px] font-semibold text-on-surface">{label}</span>
      </div>
    );
  }
  return (
    <figure className="flex flex-col gap-1.5">
      <div className="aspect-[4/3] rounded-[8px] overflow-hidden border border-outline bg-surface-subtle">
        <img
          src={url}
          alt={label}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
      <figcaption className="text-[12px] font-semibold text-on-surface-muted">{label}</figcaption>
    </figure>
  );
}

export function ModalDialog({
  open,
  title,
  subtitle,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-on-background/40 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="bg-surface border border-outline rounded-t-[16px] sm:rounded-[12px] w-full sm:max-w-lg max-h-[90vh] overflow-y-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 p-5 border-b border-outline sticky top-0 bg-surface z-10">
          <div className="min-w-0">
            <h2 className="text-[18px] leading-[24px] font-semibold text-on-surface">{title}</h2>
            {subtitle && <p className="text-[13px] text-on-surface-muted mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] border border-outline text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatPct(num: number, denom: number): string {
  if (denom <= 0) return '0%';
  return `${Math.round((num / denom) * 100)}%`;
}

export function LocalityMapView({
  lanes,
  showUnderserved,
  onToggleUnderserved,
  selectedLane,
  onSelectLane,
}: {
  lanes: LaneCoverage[];
  showUnderserved: boolean;
  onToggleUnderserved: () => void;
  selectedLane: string;
  onSelectLane: (lane: string) => void;
}) {
  const activeLane = lanes.find((l) => l.lane === selectedLane) ?? lanes[0];

  return (
    <div className="flex flex-col gap-4">
      <div className="bg-surface border border-outline rounded-[12px] p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[14px] font-semibold text-on-surface">
              Sunrise Nagar · Underserved-lanes layer {showUnderserved ? 'ON' : 'OFF'}
            </p>
            <p className="text-[13px] text-on-surface-muted">
              Select a lane to inspect verified plumbing, electrical, and backup bench coverage.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleUnderserved}
            className={`min-h-[40px] px-3.5 py-2 rounded-[8px] text-[13px] font-semibold border whitespace-nowrap shrink-0 transition-colors ${
              showUnderserved
                ? 'bg-warning-container text-on-warning-container border-terracotta'
                : 'bg-surface text-on-surface border-outline-strong hover:bg-surface-subtle'
            }`}
          >
            {showUnderserved ? 'Hide underserved gaps' : 'Show underserved gaps'}
          </button>
        </div>

        {/* Clean schematic neighborhood lane map */}
        <div className="rounded-[10px] border border-outline bg-[#F4F6F1] p-4 sm:p-5 overflow-hidden">
          <svg
            viewBox="0 0 640 250"
            className="w-full h-auto"
            role="img"
            aria-label="Schematic map of Sunrise Nagar Lanes 3, 4, 5, and 6"
          >
            {/* Subtle neighborhood blocks */}
            <rect x="0" y="0" width="640" height="250" rx="8" fill="#F4F6F1" />
            {/* Main arterial road */}
            <line x1="20" y1="125" x2="620" y2="125" stroke="#D8DFD9" strokeWidth="14" strokeLinecap="round" />
            <line x1="20" y1="125" x2="620" y2="125" stroke="#F8F7F2" strokeWidth="2" strokeDasharray="8 8" />
            <text x="530" y="114" fill="#56615A" fontSize="11" fontWeight="600">
              Main Avenue
            </text>

            {lanes.map((lane, idx) => {
              const positions = [
                { x: 48, y: 20, w: 130, h: 86 },
                { x: 205, y: 20, w: 130, h: 86 },
                { x: 120, y: 146, w: 165, h: 86 },
                { x: 345, y: 146, w: 165, h: 86 },
              ];
              const p = positions[idx] || positions[0];
              const isSelected = lane.lane === selectedLane;
              const isWarn = showUnderserved && lane.isUnderserved;

              const fill = isWarn ? '#F4E7DD' : '#FFFFFF';
              const stroke = isSelected ? '#244B3D' : isWarn ? '#C98B70' : '#C1C8C3';
              const strokeWidth = isSelected ? 2.5 : 1.5;

              return (
                <g
                  key={lane.lane}
                  transform={`translate(${p.x}, ${p.y})`}
                  onClick={() => onSelectLane(lane.lane)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    width={p.w}
                    height={p.h}
                    rx="10"
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                  />
                  <text
                    x="14"
                    y="26"
                    fill={isWarn ? '#6A3A25' : '#252A27'}
                    fontSize="14"
                    fontWeight="700"
                  >
                    {lane.lane}
                  </text>
                  <text
                    x="14"
                    y="48"
                    fill={isWarn ? '#6A3A25' : '#56615A'}
                    fontSize="11"
                    fontWeight="600"
                  >
                    {lane.totalProviders} verified {lane.totalProviders === 1 ? 'pro' : 'pros'}
                  </text>
                  <text
                    x="14"
                    y="68"
                    fill={isWarn ? '#6A3A25' : '#244B3D'}
                    fontSize="11"
                    fontWeight="600"
                  >
                    {lane.backupReady ? 'Backup ready' : lane.totalProviders === 0 ? '0 verified' : 'No backup'}
                  </text>
                </g>
              );
            })}

            {/* Kochi landmark pin */}
            <g transform="translate(462, 38)">
              <rect width="142" height="50" rx="8" fill="#EAF1EB" stroke="#A6B8A0" strokeWidth="1" />
              <text x="12" y="22" fill="#19392F" fontSize="11" fontWeight="700">
                Sunrise Park
              </text>
              <text x="12" y="38" fill="#56615A" fontSize="10" fontWeight="400">
                Central meeting point
              </text>
            </g>
          </svg>
        </div>

        {/* Lane list cards matching Provider_Discovery__Mobile_.html */}
        <div className="flex flex-col gap-2">
          {lanes.map((lane) => {
            const warn = showUnderserved && lane.isUnderserved;
            const selected = lane.lane === selectedLane;
            return (
              <button
                key={lane.lane}
                type="button"
                onClick={() => onSelectLane(lane.lane)}
                className={`w-full text-left p-3.5 rounded-[8px] border flex items-center justify-between gap-3 transition-colors ${
                  warn
                    ? 'bg-warning-container border-terracotta text-on-warning-container'
                    : 'bg-surface-subtle border-outline text-on-surface hover:border-outline-strong'
                } ${selected ? 'ring-2 ring-primary ring-offset-1' : ''}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {warn ? (
                    <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  )}
                  <span className="text-[13px] font-semibold truncate">
                    {lane.lane} ({lane.statusLabel})
                  </span>
                </div>
                <span
                  className={`text-[12px] font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                    warn ? 'text-on-warning-container' : 'text-primary'
                  }`}
                >
                  {lane.totalProviders} {lane.totalProviders === 1 ? 'provider' : 'providers'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {activeLane && (
        <div className="bg-surface border border-outline rounded-[12px] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-[8px] bg-surface-subtle border border-outline flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-[16px] font-semibold text-on-surface">{activeLane.lane} summary</h3>
              <p className="text-[13px] text-on-surface-muted mt-0.5">{activeLane.gapNote}</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-[13px] tabular-nums">
            <span className="text-on-surface-muted">
              Plumbing: <strong className="text-on-surface">{activeLane.plumbingVerified}</strong>
            </span>
            <span className="text-on-surface-muted">
              Electrical: <strong className="text-on-surface">{activeLane.electricalVerified}</strong>
            </span>
            <span className="text-on-surface-muted">
              Backup: <strong className="text-on-surface">{activeLane.backupReady ? 'Yes' : 'No'}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
