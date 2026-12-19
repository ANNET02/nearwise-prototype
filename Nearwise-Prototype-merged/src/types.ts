export type AppRole = 'resident' | 'provider' | 'operations';

export type ResidentRoute =
  | 'overview'
  | 'find-providers'
  | 'locality-map'
  | 'my-enquiries'
  | 'quotations'
  | 'commitments'
  | 'backup-requests'
  | 'saved-providers'
  | 'settings';

export type ProviderRoute =
  | 'overview'
  | 'enquiries'
  | 'quotations'
  | 'schedule'
  | 'job-updates'
  | 'additional-work'
  | 'invoicing'
  | 'reliability-record'
  | 'service-lanes'
  | 'verification-profile';

export type OperationsRoute =
  | 'overview'
  | 'provider-verification'
  | 'provider-management'
  | 'localities-lanes'
  | 'commitment-monitoring'
  | 'backups'
  | 'disputes'
  | 'reliability-analytics'
  | 'audit-history';

export type TradeCategory = 'Plumbing' | 'Electrical';

export type VerificationStatus = 'Verified' | 'Limited history' | 'Pending confirmation' | 'Suspended';

export type BackupState = 'awaiting' | 'searching' | 'approved' | 'none' | 'declined';

export interface LaneRecord {
  lane: string;
  scheduled: number;
  arrived: number;
  cancellations: number;
  limitedHistory?: boolean;
  note?: string;
}

export interface ProviderFeedback {
  id: string;
  residentName: string;
  jobId: string;
  closedDate: string;
  summary: string;
}

export interface Provider {
  id: string;
  name: string;
  trade: TradeCategory;
  tradeLabel: string;
  lanes: string[];
  laneLabel: string;
  pendingLane?: string;
  languages: string[];
  availableToday: boolean;
  todaySlot?: string;
  workingHours: string;
  typicalRef?: string;
  backupBench: boolean;
  verification: VerificationStatus;
  avatarUrl?: string;
  scheduled90d: number;
  arrived90d: number;
  priceAccurateDenom: number;
  priceAccurateNum: number;
  cancellations90d: number;
  lateCancellations90d: number;
  repeatHouseholdsNum: number;
  repeatHouseholdsDenom: number;
  responseLabel: string;
  responseMinutes: number;
  laneRecords: LaneRecord[];
  feedback: ProviderFeedback[];
  saved: boolean;
  verificationDocs: string[];
  phoneMasked: string;
  joinedDate: string;
}

export interface EnquiryPhoto {
  id: string;
  label: string;
  url: string;
}

export interface Enquiry {
  id: string;
  category: TradeCategory;
  title: string;
  description: string;
  locality: string;
  lane: string;
  preferredWindow: string;
  submittedAt: string;
  asSeenAt: string;
  submittedBy: string;
  status: 'Enquiry' | 'Quoted' | 'Closed';
  photos: EnquiryPhoto[];
  invitedProviderIds: string[];
}

export interface Quotation {
  id: string;
  enquiryId: string;
  providerId: string;
  providerName: string;
  slotWindow: string;
  labour: number;
  materials: number;
  other: number;
  total: number;
  submittedAt: string;
  status: 'Open' | 'Accepted' | 'Not accepted';
  reliabilityNote: string;
  notes?: string;
}

export interface TimelineEvent {
  id: string;
  timestamp: string;
  actor: string;
  channel: string;
  description: string;
  highlight?: boolean;
}

export interface AdditionalWorkRequest {
  id: string;
  commitmentId: string;
  requestedBy: string;
  reason: string;
  amount: number;
  requestedAt: string;
  status: 'Pending' | 'Approved' | 'Declined';
  resolvedAt?: string;
}

export type CommitmentStatus =
  | 'Scheduled'
  | 'On my way'
  | 'Arrived'
  | 'In progress'
  | 'Completed'
  | 'Closed'
  | 'Provider cancelled';

export interface Commitment {
  id: string;
  enquiryId: string;
  category: TradeCategory;
  title: string;
  providerId: string;
  providerName: string;
  residentName: string;
  lane: string;
  slotWindow: string;
  status: CommitmentStatus;
  lockedAmount: number;
  additionAmount: number;
  finalAmount: number;
  varianceAmount: number;
  cancellationNote?: string;
  linkedFromId?: string;
  linkedToId?: string;
  timeline: TimelineEvent[];
  reviewed?: boolean;
  reviewText?: string;
  reviewOutcome?: 'Arrived on time' | 'Slightly late' | 'Price matched quote';
}

export interface BackupOffer {
  id: string;
  originalCommitmentId: string;
  replacementCommitmentId?: string;
  providerId: string;
  providerName: string;
  providerLaneSummary: string;
  providerReliabilitySummary: string;
  responseMinutes: number;
  originalAmount: number;
  quotedAmount: number;
  originalSlot: string;
  proposedSlot: string;
  elapsedMinutes: number;
  state: BackupState;
  declinedReason?: string;
}

export interface DisputeRecord {
  id: string;
  commitmentId: string;
  residentName: string;
  providerName: string;
  category: string;
  description: string;
  amountInQuestion: number;
  submittedAt: string;
  status: 'Open' | 'Under review' | 'Resolved';
  resolutionNote?: string;
}

export interface LaneCoverage {
  lane: string;
  statusLabel: string;
  isUnderserved: boolean;
  plumbingVerified: number;
  electricalVerified: number;
  backupReady: boolean;
  totalProviders: number;
  gapNote: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: AppRole;
  entityId: string;
  action: string;
  details: string;
}

export interface VerificationQueueItem {
  id: string;
  providerId: string;
  providerName: string;
  trade: TradeCategory;
  requestType: 'Lane expansion' | 'Initial verification' | 'Backup bench';
  laneRequested: string;
  submittedAt: string;
  note: string;
  status: 'Pending' | 'Confirmed' | 'More info requested';
}

export type OnboardingStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under review'
  | 'More information required'
  | 'Approved'
  | 'Rejected'
  | 'Suspended'
  | 'Revoked';

export interface ProviderReference {
  name: string;
  role: string;
  phone: string;
}

/** Mohan V.'s application (plumber, Lane 6). Ops decisions on VQ-103 update `status`. */
export interface OnboardingState {
  activeView: 'step9' | 'submitted';
  inspectedStep: number | null;
  reference1: ProviderReference;
  reference2: ProviderReference;
  workHistory: string;
  status: OnboardingStatus;
  lastDecisionReason: string;
}

export interface NearwiseState {
  onboarding: OnboardingState;
  locality: string;
  residentLane: string;
  providers: Provider[];
  enquiries: Enquiry[];
  quotations: Quotation[];
  commitments: Commitment[];
  backupOffer: BackupOffer;
  disputes: DisputeRecord[];
  laneCoverage: LaneCoverage[];
  verificationQueue: VerificationQueueItem[];
  additionalWork: AdditionalWorkRequest[];
  auditLog: AuditEntry[];
}
