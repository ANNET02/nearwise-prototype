import { useCallback, useEffect, useState } from 'react';
import { INITIAL_STATE } from '../data/seed';
import type {
  AppRole,
  BackupState,
  Commitment,
  CommitmentStatus,
  NearwiseState,
  OnboardingState,
  ProviderReference,
  TradeCategory,
} from '../types';

const STORAGE_KEY = 'nearwise_prototype_v2';

function formatNowLabel(): string {
  return 'Sun 20 Dec, 15:46';
}

function loadState(): NearwiseState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as NearwiseState;
    if (
      !parsed ||
      !Array.isArray(parsed.providers) ||
      !Array.isArray(parsed.commitments) ||
      !parsed.onboarding
    ) {
      return INITIAL_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_STATE;
  }
}

export function useNearwiseStore() {
  const [state, setState] = useState<NearwiseState>(loadState);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  }, []);

  const appendAudit = (
    prev: NearwiseState,
    actor: string,
    role: AppRole,
    entityId: string,
    action: string,
    details: string,
  ) => ({
    id: `AUD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: formatNowLabel(),
    actor,
    role,
    entityId,
    action,
    details,
  });

  const setLocality = useCallback((locality: string) => {
    setState((prev) => ({ ...prev, locality }));
  }, []);

  const setResidentLane = useCallback((lane: string) => {
    setState((prev) => ({ ...prev, residentLane: lane }));
  }, []);

  const toggleSaveProvider = useCallback(
    (providerId: string) => {
      setState((prev) => {
        const target = prev.providers.find((p) => p.id === providerId);
        if (!target) return prev;
        const nextSaved = !target.saved;
        showToast(nextSaved ? `${target.name} saved` : `${target.name} removed from saved`);
        return {
          ...prev,
          providers: prev.providers.map((p) =>
            p.id === providerId ? { ...p, saved: nextSaved } : p,
          ),
        };
      });
    },
    [showToast],
  );

  const approveBackupOffer = useCallback(() => {
    setState((prev) => {
      if (prev.backupOffer.state === 'approved') return prev;
      const newId = 'NW-1044';
      const replacement: Commitment = {
        id: newId,
        enquiryId: prev.backupOffer.originalCommitmentId,
        category: 'Electrical',
        title: 'Fan regulator and tripping MCB (backup)',
        providerId: prev.backupOffer.providerId,
        providerName: prev.backupOffer.providerName,
        residentName: 'Meera Nair',
        lane: 'Lane 3',
        slotWindow: prev.backupOffer.proposedSlot,
        status: 'Scheduled',
        lockedAmount: prev.backupOffer.quotedAmount,
        additionAmount: 0,
        finalAmount: prev.backupOffer.quotedAmount,
        varianceAmount: 0,
        linkedFromId: prev.backupOffer.originalCommitmentId,
        timeline: [
          {
            id: `ev-${Date.now()}-1`,
            timestamp: formatNowLabel(),
            actor: 'Meera Nair',
            channel: 'Resident app',
            description: `Approved backup offer from ${prev.backupOffer.providerName} (₹${prev.backupOffer.quotedAmount.toLocaleString('en-IN')})`,
            highlight: true,
          },
          {
            id: `ev-${Date.now()}-2`,
            timestamp: formatNowLabel(),
            actor: 'Nearwise ledger',
            channel: 'Ledger',
            description: `Created ${newId} linked to ${prev.backupOffer.originalCommitmentId} (remains Provider cancelled).`,
          },
        ],
      };

      const nextCommitments = prev.commitments
        .map((c) =>
          c.id === prev.backupOffer.originalCommitmentId
            ? {
                ...c,
                linkedToId: newId,
                timeline: [
                  ...c.timeline,
                  {
                    id: `ev-${Date.now()}-3`,
                    timestamp: formatNowLabel(),
                    actor: 'Meera Nair',
                    channel: 'Resident app',
                    description: `Replacement commitment ${newId} approved (${prev.backupOffer.providerName}, ₹${prev.backupOffer.quotedAmount.toLocaleString('en-IN')})`,
                  },
                ],
              }
            : c,
        )
        .filter((c) => c.id !== newId);

      showToast(`Backup approved · ${newId} scheduled with ${prev.backupOffer.providerName}`);

      return {
        ...prev,
        commitments: [replacement, ...nextCommitments],
        backupOffer: {
          ...prev.backupOffer,
          state: 'approved',
          replacementCommitmentId: newId,
        },
        auditLog: [
          appendAudit(
            prev,
            'Meera Nair',
            'resident',
            newId,
            'Backup replacement approved',
            `${prev.backupOffer.providerName} locked at ₹${prev.backupOffer.quotedAmount.toLocaleString('en-IN')} for ${prev.backupOffer.proposedSlot}. Linked to NW-1043.`,
          ),
          ...prev.auditLog,
        ],
      };
    });
  }, [showToast]);

  const declineBackupOffer = useCallback(() => {
    setState((prev) => {
      showToast('Backup offer declined · Operations notified');
      return {
        ...prev,
        backupOffer: {
          ...prev.backupOffer,
          state: 'none',
          declinedReason: 'Declined by resident',
        },
        auditLog: [
          appendAudit(
            prev,
            'Meera Nair',
            'resident',
            prev.backupOffer.originalCommitmentId,
            'Backup offer declined',
            `Declined ${prev.backupOffer.providerName} offer (₹${prev.backupOffer.quotedAmount.toLocaleString('en-IN')}). Returned to operations support.`,
          ),
          ...prev.auditLog,
        ],
      };
    });
  }, [showToast]);

  const setBackupPreviewState = useCallback((nextState: BackupState) => {
    setState((prev) => ({
      ...prev,
      backupOffer: {
        ...prev.backupOffer,
        state: nextState,
      },
    }));
  }, []);

  const submitEnquiry = useCallback(
    (payload: {
      category: TradeCategory;
      title: string;
      description: string;
      lane: string;
      preferredWindow: string;
      targetProviderId?: string;
    }) => {
      let createdId = '';
      setState((prev) => {
        const num = 1045 + prev.enquiries.length - 2;
        createdId = `NW-${num}`;
        const invited = payload.targetProviderId
          ? [payload.targetProviderId]
          : prev.providers
              .filter((p) => p.trade === payload.category && p.lanes.includes(payload.lane))
              .map((p) => p.id);
        const newEnquiry = {
          id: createdId,
          category: payload.category,
          title: payload.title.trim(),
          description: payload.description.trim(),
          locality: 'Sunrise Nagar',
          lane: payload.lane,
          preferredWindow: payload.preferredWindow,
          submittedAt: `${formatNowLabel()}`,
          asSeenAt: `As seen ${formatNowLabel()}`,
          submittedBy: 'Meera Nair',
          status: 'Enquiry' as const,
          photos: [],
          invitedProviderIds: invited,
        };
        showToast(`Enquiry ${createdId} submitted (not a booking yet)`);
        return {
          ...prev,
          enquiries: [newEnquiry, ...prev.enquiries],
          auditLog: [
            appendAudit(
              prev,
              'Meera Nair',
              'resident',
              createdId,
              'Service enquiry submitted',
              `${payload.category} · ${payload.title.trim()} (${payload.lane}).`,
            ),
            ...prev.auditLog,
          ],
        };
      });
      return createdId;
    },
    [showToast],
  );

  const submitQuotation = useCallback(
    (payload: {
      enquiryId: string;
      providerId: string;
      labour: number;
      materials: number;
      other: number;
      slotWindow: string;
      notes?: string;
    }) => {
      setState((prev) => {
        const provider = prev.providers.find((p) => p.id === payload.providerId);
        if (!provider) return prev;
        const total = payload.labour + payload.materials + payload.other;
        const rate = Math.round((provider.arrived90d / Math.max(1, provider.scheduled90d)) * 100);
        const newQuote = {
          id: `QT-${payload.enquiryId}-${Date.now()}`,
          enquiryId: payload.enquiryId,
          providerId: provider.id,
          providerName: provider.name,
          slotWindow: payload.slotWindow,
          labour: payload.labour,
          materials: payload.materials,
          other: payload.other,
          total,
          submittedAt: formatNowLabel(),
          status: 'Open' as const,
          reliabilityNote:
            provider.verification === 'Limited history'
              ? `${provider.scheduled90d} scheduled jobs · Limited history (raw counts only)`
              : `${provider.arrived90d}/${provider.scheduled90d} arrived (${rate}%) · ${provider.priceAccurateNum}/${provider.priceAccurateDenom} within 10%`,
          notes: payload.notes,
        };
        showToast(`Quote ₹${total.toLocaleString('en-IN')} sent for ${payload.enquiryId}`);
        return {
          ...prev,
          quotations: [newQuote, ...prev.quotations],
          enquiries: prev.enquiries.map((e) =>
            e.id === payload.enquiryId && e.status === 'Enquiry'
              ? { ...e, status: 'Quoted' }
              : e,
          ),
          auditLog: [
            appendAudit(
              prev,
              provider.name,
              'provider',
              payload.enquiryId,
              'Itemised quote submitted',
              `₹${total.toLocaleString('en-IN')} (Labour ₹${payload.labour}, Materials ₹${payload.materials}, Other ₹${payload.other}).`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const acceptQuotation = useCallback(
    (quoteId: string) => {
      setState((prev) => {
        const quote = prev.quotations.find((q) => q.id === quoteId);
        if (!quote) return prev;
        const enquiry = prev.enquiries.find((e) => e.id === quote.enquiryId);
        if (!enquiry) return prev;
        const newCommitment: Commitment = {
          id: enquiry.id,
          enquiryId: enquiry.id,
          category: enquiry.category,
          title: enquiry.title,
          providerId: quote.providerId,
          providerName: quote.providerName,
          residentName: enquiry.submittedBy,
          lane: enquiry.lane,
          slotWindow: quote.slotWindow,
          status: 'Scheduled',
          lockedAmount: quote.total,
          additionAmount: 0,
          finalAmount: quote.total,
          varianceAmount: 0,
          timeline: [
            {
              id: `ev-${Date.now()}-1`,
              timestamp: enquiry.submittedAt,
              actor: enquiry.submittedBy,
              channel: 'Resident app',
              description: 'Enquiry submitted',
            },
            {
              id: `ev-${Date.now()}-2`,
              timestamp: quote.submittedAt,
              actor: quote.providerName,
              channel: 'Provider app',
              description: `Quoted ₹${quote.total.toLocaleString('en-IN')}`,
            },
            {
              id: `ev-${Date.now()}-3`,
              timestamp: formatNowLabel(),
              actor: 'Meera Nair',
              channel: 'Resident app',
              description: `Accepted (price locked) ₹${quote.total.toLocaleString('en-IN')}`,
              highlight: true,
            },
          ],
        };

        showToast(`Quote accepted · Price locked at ₹${quote.total.toLocaleString('en-IN')}`);

        return {
          ...prev,
          quotations: prev.quotations.map((q) =>
            q.enquiryId === quote.enquiryId
              ? { ...q, status: q.id === quote.id ? 'Accepted' : 'Not accepted' }
              : q,
          ),
          enquiries: prev.enquiries.map((e) =>
            e.id === enquiry.id ? { ...e, status: 'Closed' } : e,
          ),
          commitments: [newCommitment, ...prev.commitments.filter((c) => c.id !== enquiry.id)],
          auditLog: [
            appendAudit(
              prev,
              'Meera Nair',
              'resident',
              enquiry.id,
              'Quotation accepted & locked',
              `Accepted ${quote.providerName} at ₹${quote.total.toLocaleString('en-IN')}.`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const submitReview = useCallback(
    (
      commitmentId: string,
      outcome: 'Arrived on time' | 'Slightly late' | 'Price matched quote',
      text: string,
    ) => {
      setState((prev) => {
        const commitment = prev.commitments.find((c) => c.id === commitmentId);
        if (!commitment) return prev;
        showToast(`Verified job feedback posted for ${commitmentId}`);
        return {
          ...prev,
          commitments: prev.commitments.map((c) =>
            c.id === commitmentId
              ? { ...c, reviewed: true, reviewOutcome: outcome, reviewText: text }
              : c,
          ),
          providers: prev.providers.map((p) =>
            p.id === commitment.providerId
              ? {
                  ...p,
                  feedback: [
                    {
                      id: `fb-${Date.now()}`,
                      residentName: commitment.residentName,
                      jobId: commitment.id,
                      closedDate: 'Sun 20 Dec',
                      summary: `${outcome}. ${text}`,
                    },
                    ...p.feedback,
                  ],
                }
              : p,
          ),
          auditLog: [
            appendAudit(
              prev,
              commitment.residentName,
              'resident',
              commitmentId,
              'Verified feedback recorded',
              `${outcome} — ${text}`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const reportDiscrepancy = useCallback(
    (commitmentId: string, category: string, description: string, amount: number) => {
      setState((prev) => {
        const commitment = prev.commitments.find((c) => c.id === commitmentId);
        if (!commitment) return prev;
        const disputeId = `DSP-${201 + prev.disputes.length}`;
        showToast(`Discrepancy ${disputeId} logged with Kochi Operations`);
        return {
          ...prev,
          disputes: [
            {
              id: disputeId,
              commitmentId,
              residentName: commitment.residentName,
              providerName: commitment.providerName,
              category,
              description,
              amountInQuestion: amount,
              submittedAt: formatNowLabel(),
              status: 'Open',
            },
            ...prev.disputes,
          ],
          auditLog: [
            appendAudit(
              prev,
              commitment.residentName,
              'resident',
              disputeId,
              'Discrepancy reported',
              `${commitmentId} · ${category} (₹${amount.toLocaleString('en-IN')}).`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const updateCommitmentStatus = useCallback(
    (commitmentId: string, status: CommitmentStatus, actorName: string, note: string) => {
      setState((prev) => {
        showToast(`${commitmentId} updated to ${status}`);
        return {
          ...prev,
          commitments: prev.commitments.map((c) =>
            c.id === commitmentId
              ? {
                  ...c,
                  status,
                  timeline: [
                    ...c.timeline,
                    {
                      id: `ev-${Date.now()}`,
                      timestamp: formatNowLabel(),
                      actor: actorName,
                      channel: 'Provider app',
                      description: note,
                      highlight: status === 'Completed' || status === 'Closed',
                    },
                  ],
                }
              : c,
          ),
          auditLog: [
            appendAudit(prev, actorName, 'provider', commitmentId, `Job status: ${status}`, note),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const requestAdditionalWork = useCallback(
    (commitmentId: string, requestedBy: string, reason: string, amount: number) => {
      setState((prev) => {
        showToast(`Additional work request (₹${amount.toLocaleString('en-IN')}) sent for approval`);
        return {
          ...prev,
          additionalWork: [
            {
              id: `AW-${Date.now()}`,
              commitmentId,
              requestedBy,
              reason,
              amount,
              requestedAt: formatNowLabel(),
              status: 'Pending',
            },
            ...prev.additionalWork,
          ],
          auditLog: [
            appendAudit(
              prev,
              requestedBy,
              'provider',
              commitmentId,
              'Additional work requested',
              `₹${amount.toLocaleString('en-IN')} — ${reason}`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const resolveAdditionalWork = useCallback(
    (id: string, approve: boolean) => {
      setState((prev) => {
        const item = prev.additionalWork.find((a) => a.id === id);
        if (!item || item.status !== 'Pending') return prev;
        showToast(
          approve
            ? `Approved ₹${item.amount.toLocaleString('en-IN')} add-on`
            : 'Additional work request declined',
        );
        return {
          ...prev,
          additionalWork: prev.additionalWork.map((a) =>
            a.id === id
              ? { ...a, status: approve ? 'Approved' : 'Declined', resolvedAt: formatNowLabel() }
              : a,
          ),
          commitments: approve
            ? prev.commitments.map((c) =>
                c.id === item.commitmentId
                  ? {
                      ...c,
                      additionAmount: c.additionAmount + item.amount,
                      finalAmount: c.lockedAmount + c.additionAmount + item.amount,
                      timeline: [
                        ...c.timeline,
                        {
                          id: `ev-${Date.now()}`,
                          timestamp: formatNowLabel(),
                          actor: 'Meera Nair',
                          channel: 'Resident app',
                          description: `Approved ₹${item.amount.toLocaleString('en-IN')} · ${item.reason}`,
                        },
                      ],
                    }
                  : c,
              )
            : prev.commitments,
          auditLog: [
            appendAudit(
              prev,
              'Meera Nair',
              'resident',
              item.commitmentId,
              approve ? 'Additional work approved' : 'Additional work declined',
              `₹${item.amount.toLocaleString('en-IN')} — ${item.reason}`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const toggleProviderLane = useCallback(
    (providerId: string, lane: string) => {
      setState((prev) => {
        const provider = prev.providers.find((p) => p.id === providerId);
        if (!provider) return prev;
        const has = provider.lanes.includes(lane);
        const nextLanes = has
          ? provider.lanes.filter((l) => l !== lane)
          : [...provider.lanes, lane].sort();
        const label = nextLanes.length === 0 ? 'No lanes' : nextLanes.join(' & ');
        showToast(`${provider.name} service lanes updated: ${label}`);
        return {
          ...prev,
          providers: prev.providers.map((p) =>
            p.id === providerId ? { ...p, lanes: nextLanes, laneLabel: label } : p,
          ),
        };
      });
    },
    [showToast],
  );

  const toggleProviderTodayAvailability = useCallback(
    (providerId: string) => {
      setState((prev) => {
        const provider = prev.providers.find((p) => p.id === providerId);
        if (!provider) return prev;
        const next = !provider.availableToday;
        showToast(next ? 'Marked available today' : 'Marked unavailable today');
        return {
          ...prev,
          providers: prev.providers.map((p) =>
            p.id === providerId ? { ...p, availableToday: next } : p,
          ),
        };
      });
    },
    [showToast],
  );

  const updateVerificationQueueItem = useCallback(
    (itemId: string, status: 'Confirmed' | 'More info requested') => {
      setState((prev) => {
        const item = prev.verificationQueue.find((v) => v.id === itemId);
        if (!item) return prev;
        showToast(
          status === 'Confirmed'
            ? `${item.providerName} (${item.laneRequested}) confirmed`
            : `Requested more info from ${item.providerName}`,
        );
        const isMohan = item.providerId === 'mohan-v';
        const mohanConfirmed = isMohan && status === 'Confirmed';
        return {
          ...prev,
          onboarding: isMohan
            ? {
                ...prev.onboarding,
                status: status === 'Confirmed' ? 'Approved' : 'More information required',
                activeView: 'submitted',
              }
            : prev.onboarding,
          verificationQueue: prev.verificationQueue.map((v) =>
            v.id === itemId ? { ...v, status } : v,
          ),
          providers:
            status === 'Confirmed' && item.requestType === 'Lane expansion'
              ? prev.providers.map((p) =>
                  p.id === item.providerId
                    ? {
                        ...p,
                        lanes: Array.from(new Set([...p.lanes, item.laneRequested])).sort(),
                        laneLabel: 'Lanes 3 & 5',
                        pendingLane: undefined,
                      }
                    : p,
                )
              : prev.providers,
          laneCoverage: mohanConfirmed
            ? prev.laneCoverage.map((l) =>
                l.lane === 'Lane 6'
                  ? {
                      ...l,
                      statusLabel: 'Plumbing · 1 verified (no backup)',
                      plumbingVerified: 1,
                      totalProviders: 1,
                      gapNote: 'Mohan V. verified for Lane 6 plumbing. No backup bench yet.',
                    }
                  : l,
              )
            : status === 'Confirmed' && item.laneRequested === 'Lane 5'
              ? prev.laneCoverage.map((l) =>
                  l.lane === 'Lane 5'
                    ? {
                        ...l,
                        statusLabel: 'Electrical · Backup active',
                        isUnderserved: false,
                        backupReady: true,
                        gapNote: 'Anil S. confirmed for Lane 5 backup bench.',
                      }
                    : l,
                )
              : prev.laneCoverage,
          auditLog: [
            appendAudit(
              prev,
              'Kochi Operations',
              'operations',
              item.providerId,
              `Verification ${status.toLowerCase()}`,
              `${item.providerName} — ${item.requestType} (${item.laneRequested}).`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const toggleProviderSuspension = useCallback(
    (providerId: string) => {
      setState((prev) => {
        const provider = prev.providers.find((p) => p.id === providerId);
        if (!provider) return prev;
        const nextStatus = provider.verification === 'Suspended' ? 'Verified' : 'Suspended';
        showToast(`${provider.name} status set to ${nextStatus}`);
        return {
          ...prev,
          providers: prev.providers.map((p) =>
            p.id === providerId ? { ...p, verification: nextStatus } : p,
          ),
          auditLog: [
            appendAudit(
              prev,
              'Kochi Operations',
              'operations',
              providerId,
              nextStatus === 'Suspended' ? 'Provider suspended' : 'Provider reinstated',
              `Account status updated to ${nextStatus}.`,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const resolveDispute = useCallback(
    (disputeId: string, resolutionNote: string) => {
      setState((prev) => {
        showToast(`Dispute ${disputeId} resolved`);
        return {
          ...prev,
          disputes: prev.disputes.map((d) =>
            d.id === disputeId ? { ...d, status: 'Resolved', resolutionNote } : d,
          ),
          auditLog: [
            appendAudit(
              prev,
              'Kochi Operations',
              'operations',
              disputeId,
              'Dispute resolved',
              resolutionNote,
            ),
            ...prev.auditLog,
          ],
        };
      });
    },
    [showToast],
  );

  const patchOnboarding = useCallback((patch: Partial<OnboardingState>) => {
    setState((prev) => ({ ...prev, onboarding: { ...prev.onboarding, ...patch } }));
  }, []);

  const setOnboardingView = useCallback(
    (view: 'step9' | 'submitted') => patchOnboarding({ activeView: view }),
    [patchOnboarding],
  );

  const inspectOnboardingStep = useCallback(
    (step: number | null) => patchOnboarding({ inspectedStep: step }),
    [patchOnboarding],
  );

  const updateOnboardingReference = useCallback(
    (slot: 'reference1' | 'reference2', patch: Partial<ProviderReference>) => {
      setState((prev) => ({
        ...prev,
        onboarding: {
          ...prev.onboarding,
          [slot]: { ...prev.onboarding[slot], ...patch },
        },
      }));
    },
    [],
  );

  const submitOnboarding = useCallback(() => {
    setState((prev) => ({
      ...prev,
      onboarding: {
        ...prev.onboarding,
        activeView: 'submitted',
        inspectedStep: null,
        status: prev.onboarding.status === 'Draft' ? 'Submitted' : prev.onboarding.status,
      },
      auditLog: [
        appendAudit(
          prev,
          'Mohan V.',
          'provider',
          'VQ-103',
          'Onboarding submitted',
          `References submitted for review (${prev.onboarding.reference1.name}, ${prev.onboarding.reference2.name}).`,
        ),
        ...prev.auditLog,
      ],
    }));
    showToast('Application submitted to Kochi Operations for verification');
  }, [showToast]);

  const resetPrototypeData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(INITIAL_STATE);
    showToast('Prototype data reset to Sun 20 Dec, 15:45 snapshot');
  }, [showToast]);

  return {
    state,
    toast,
    dismissToast: () => setToast(null),
    setLocality,
    setResidentLane,
    toggleSaveProvider,
    approveBackupOffer,
    declineBackupOffer,
    setBackupPreviewState,
    submitEnquiry,
    submitQuotation,
    acceptQuotation,
    submitReview,
    reportDiscrepancy,
    updateCommitmentStatus,
    requestAdditionalWork,
    resolveAdditionalWork,
    toggleProviderLane,
    toggleProviderTodayAvailability,
    updateVerificationQueueItem,
    toggleProviderSuspension,
    resolveDispute,
    setOnboardingView,
    inspectOnboardingStep,
    updateOnboardingReference,
    submitOnboarding,
    resetPrototypeData,
  };
}
