export type AppView =
  | 'landing'
  | 'dashboard'
  | 'discovery'
  | 'map'
  | 'profile'
  | 'enquiry'
  | 'quotations'
  | 'commitments'
  | 'backup'
  | 'arrival'
  | 'addon'
  | 'saved'
  | 'settings'
  | 'design-system';

export type LaneId = 'all' | 'Lane 3' | 'Lane 4' | 'Lane 5' | 'Lane 6';
export type ServiceCategory = 'Plumbing' | 'Electrical';

export type CommitmentStatus =
  | 'Enquiry'
  | 'Quoted'
  | 'Accepted (price locked)'
  | 'Scheduled'
  | 'Arrived'
  | 'Work started'
  | 'Additional work requested'
  | 'Additional work approved'
  | 'Additional work declined'
  | 'Completed'
  | 'Completion confirmed'
  | 'Closed'
  | 'Provider cancelled'
  | 'Resident cancelled'
  | 'No-show'
  | 'Disputed'
  | 'Backup offered'
  | 'Backup accepted'
  | 'Backup unavailable';

export interface LaneStat {
  lane: Exclude<LaneId, 'all'>;
  scheduled: number;
  arrived: number;
  cancellations: number;
  note?: string;
}

export interface ProviderService {
  name: string;
  breakdown: string;
  priceLabel: string;
}

export interface VerifiedFeedback {
  id: string;
  commitmentId: string;
  residentName: string;
  lane: string;
  dateLabel: string;
  comment: string;
}

export interface Provider {
  id: string;
  name: string;
  trade: ServiceCategory;
  entityType: 'Individual' | 'Local business';
  lanes: Exclude<LaneId, 'all'>[];
  coverageNote: string;
  languages: ('Malayalam' | 'English')[];
  verified: boolean;
  backupBench: boolean;
  availableToday: boolean;
  availabilityLabel: string;
  weeklyHours: { day: string; hours: string; highlight?: boolean }[];
  // 90-day reliability metrics
  scheduled90d: number;
  arrived90d: number;
  cancellations90d: number;
  lateCancellations90d: number;
  priceAccuracyCount?: number;
  priceAccuracyTotal?: number;
  repeatHouseholds?: number;
  repeatTotal?: number;
  addonApproved?: number;
  addonTotal?: number;
  responseTimeLabel: string;
  backupOffersAccepted?: string;
  laneStats: LaneStat[];
  services: ProviderService[];
  feedback: VerifiedFeedback[];
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  description: string;
  actor: string;
  source: string;
  tone?: 'default' | 'primary' | 'warning';
}

export interface QuoteItem {
  id: string;
  providerId: string;
  providerName: string;
  providerSubtitle: string;
  labour: number;
  materials: number;
  other: number;
  total: number;
  slot: string;
  validUntil: string;
  reliabilitySummary: string;
  limitedHistory?: boolean;
  status: 'received' | 'accepted' | 'not-accepted';
  acceptedAt?: string;
}

export interface AddonRequest {
  id: string;
  title: string;
  amount: number;
  requestedAt: string;
  decidedAt?: string;
  status: 'requested' | 'approved' | 'declined';
  note: string;
}

export interface Commitment {
  id: string;
  category: ServiceCategory;
  title: string;
  lane: Exclude<LaneId, 'all'>;
  providerId: string;
  providerName: string;
  slot: string;
  status: CommitmentStatus;
  lockedQuote: number;
  labour: number;
  materials: number;
  other: number;
  approvedAdditions: number;
  finalInvoice?: number;
  variance?: number;
  arrivalCode?: string;
  arrivalConfirmedAt?: string;
  cancellationNote?: string;
  replacementForId?: string;
  replacedById?: string;
  reviewSubmitted?: boolean;
  discrepancyNote?: string;
  addon?: AddonRequest;
  timeline: TimelineEvent[];
}

export interface EnquiryPhoto {
  id: string;
  label: string;
  src?: string;
}

export interface ServiceEnquiry {
  id: string;
  category: ServiceCategory;
  title: string;
  lane: Exclude<LaneId, 'all'>;
  preferredWindow: string;
  submittedAt: string;
  description: string;
  status: 'Enquiry' | 'Quoted' | 'Accepted (price locked)';
  photos: EnquiryPhoto[];
  quotes: QuoteItem[];
  requestedProviderId?: string;
}

export interface BackupOffer {
  originalCommitmentId: string;
  status: 'awaiting' | 'searching' | 'approved' | 'declined' | 'unavailable';
  cancelledAt: string;
  cancelledBy: string;
  cancellationHoursBefore: number;
  originalQuote: number;
  originalSlot: string;
  backupProviderId: string;
  backupProviderName: string;
  backupQuote: number;
  backupSlot: string;
  searchStartedAt: string;
  matchedAt: string;
  responseMinutes: number;
  createdCommitmentId?: string;
}

export interface NotificationPrefs {
  arrivalSms: boolean;
  addonPush: boolean;
  backupCalls: boolean;
  weeklySummary: boolean;
}
