import { EyeOff, CheckCircle2 } from 'lucide-react';
import { ONBOARDING_STEPS, VERIFICATION_LIFECYCLE } from './data';
import type { NearwiseState, ProviderReference } from '../types';
import { StatusTag } from './StatusTag';

interface ProviderOnboardingProps {
  state: NearwiseState;
  onSetView: (view: 'step9' | 'submitted') => void;
  onInspectStep: (stepNum: number | null) => void;
  onUpdateReference: (slot: 'reference1' | 'reference2', patch: Partial<ProviderReference>) => void;
  onSubmitOnboarding: () => void;
}

export function ProviderOnboarding({
  state,
  onSetView,
  onInspectStep,
  onUpdateReference,
  onSubmitOnboarding,
}: ProviderOnboardingProps) {
  const { onboarding } = state;
  const isStep9 = onboarding.activeView === 'step9';
  const currentStatus = onboarding.status;

  const inspectedStepObj = onboarding.inspectedStep
    ? ONBOARDING_STEPS.find((s) => s.num === onboarding.inspectedStep) ?? null
    : null;

  const statusTone =
    currentStatus === 'Approved'
      ? 'positive'
      : currentStatus === 'Rejected' || currentStatus === 'Revoked'
      ? 'error'
      : 'warning';

  return (
    <>
      {/* View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] leading-[28px] font-semibold text-on-surface">
            Provider onboarding
          </h1>
          <p className="text-[13px] text-on-surface-muted">
            Mohan V. · Plumber · Sunrise Nagar, Lane 6
          </p>
        </div>

        <div className="inline-flex rounded border border-outline bg-surface p-1 gap-1 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              onSetView('step9');
              onInspectStep(null);
            }}
            className={`flex-1 sm:flex-none min-h-[38px] px-3 rounded text-[12px] font-semibold whitespace-nowrap transition-colors ${
              isStep9
                ? 'bg-primary-action text-on-primary-action'
                : 'text-on-surface hover:bg-surface-subtle'
            }`}
          >
            Step 9 · References
          </button>
          <button
            type="button"
            onClick={() => {
              onSetView('submitted');
              onInspectStep(null);
            }}
            className={`flex-1 sm:flex-none min-h-[38px] px-3 rounded text-[12px] font-semibold whitespace-nowrap transition-colors ${
              !isStep9
                ? 'bg-primary-action text-on-primary-action'
                : 'text-on-surface hover:bg-surface-subtle'
            }`}
          >
            Submitted, under review
          </button>
        </div>
      </div>

      {/* Visibility Notice */}
      <div className="bg-surface border border-outline rounded-xl p-4 sm:p-5 flex items-start gap-3">
        {currentStatus === 'Approved' ? (
          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <EyeOff className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div>
          <p className="text-[15px] font-semibold text-on-surface">
            {currentStatus === 'Approved'
              ? 'Mohan V. is approved and publicly discoverable in Sunrise Nagar Lane 6'
              : 'Mohan V. is not publicly discoverable until approved'}
          </p>
          <p className="text-[13px] text-on-surface-muted mt-0.5">
            Electricians are asked for the licence legally required for the work. Plumbers are verified via identity evidence, work history, and two references—no universal plumber licence is invented.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 4 cols: 10-Step Stepper */}
        <aside
          aria-label="Onboarding stepper"
          className="lg:col-span-4 bg-surface border border-outline rounded-xl p-4 sm:p-5 flex flex-col gap-3"
        >
          <div className="flex items-center justify-between pb-2 border-b border-outline">
            <h2 className="text-[16px] font-semibold text-on-surface">Onboarding steps</h2>
            <span className="text-[12px] font-semibold text-primary tabular-nums">
              {isStep9 ? '9 / 10' : '10 / 10'}
            </span>
          </div>
          <ol className="grid grid-cols-2 lg:grid-cols-1 gap-1.5 text-[12px] font-semibold">
            {ONBOARDING_STEPS.map((step) => {
              const isCurrent =
                (isStep9 && step.num === 9 && !inspectedStepObj) ||
                (!isStep9 && step.num === 10 && !inspectedStepObj) ||
                inspectedStepObj?.num === step.num;
              const isCompleted = step.num < 9 || (!isStep9 && step.num === 9);
              return (
                <li key={step.num}>
                  <button
                    type="button"
                    onClick={() => {
                      if (step.num === 9) {
                        onSetView('step9');
                        onInspectStep(null);
                      } else if (step.num === 10) {
                        onSetView('submitted');
                        onInspectStep(null);
                      } else {
                        onInspectStep(step.num);
                      }
                    }}
                    className={`w-full text-left px-3 py-2 rounded transition-colors ${
                      isCurrent
                        ? 'bg-primary-action text-on-primary-action'
                        : isCompleted
                        ? 'bg-positive-container text-on-positive-container hover:bg-sage/30'
                        : 'bg-surface-subtle text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    {step.num}. {step.label}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Right 8 cols */}
        <div className="lg:col-span-8 flex flex-col gap-5">
          {inspectedStepObj ? (
            <section className="bg-surface border border-outline rounded-xl p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-primary tabular-nums">
                    Step {inspectedStepObj.num} of 10 · Completed
                  </p>
                  <h2 className="text-[20px] font-semibold text-on-surface mt-1">
                    {inspectedStepObj.label}
                  </h2>
                </div>
                <StatusTag label="Completed" tone="positive" />
              </div>
              <div className="bg-surface-subtle border border-outline rounded-lg p-4 text-[14px] text-on-surface">
                {inspectedStepObj.summary}
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onInspectStep(null);
                    onSetView('step9');
                  }}
                  className="min-h-[40px] px-4 rounded bg-primary-action text-on-primary-action text-[13px] font-semibold"
                >
                  Return to Step 9
                </button>
              </div>
            </section>
          ) : isStep9 ? (
            <section className="bg-surface border border-outline rounded-xl p-5 sm:p-6 flex flex-col gap-5">
              <div>
                <p className="text-[12px] font-semibold text-primary">Step 9 of 10</p>
                <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface mt-1">
                  References &amp; work history
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-surface-subtle border border-outline rounded-lg p-4 flex flex-col gap-3">
                  <p className="text-[15px] font-semibold text-on-surface">Reference 1</p>
                  <div>
                    <label htmlFor="ref1-name" className="text-[12px] font-semibold text-on-surface-muted block mb-1">
                      Full name
                    </label>
                    <input
                      id="ref1-name"
                      type="text"
                      value={onboarding.reference1.name}
                      onChange={(e) => onUpdateReference('reference1', { name: e.target.value })}
                      className="w-full min-h-[44px] rounded border border-outline bg-surface px-3 text-[14px] text-on-surface"
                    />
                  </div>
                  <div>
                    <label htmlFor="ref1-role" className="text-[12px] font-semibold text-on-surface-muted block mb-1">
                      Relationship / role
                    </label>
                    <input
                      id="ref1-role"
                      type="text"
                      value={onboarding.reference1.role}
                      onChange={(e) => onUpdateReference('reference1', { role: e.target.value })}
                      className="w-full min-h-[44px] rounded border border-outline bg-surface px-3 text-[14px] text-on-surface"
                    />
                  </div>
                  <div>
                    <label htmlFor="ref1-phone" className="text-[12px] font-semibold text-on-surface-muted block mb-1">
                      Phone number
                    </label>
                    <input
                      id="ref1-phone"
                      type="tel"
                      value={onboarding.reference1.phone}
                      onChange={(e) => onUpdateReference('reference1', { phone: e.target.value })}
                      className="w-full min-h-[44px] rounded border border-outline bg-surface px-3 text-[14px] text-on-surface tabular-nums"
                    />
                  </div>
                </div>

                <div className="bg-surface-subtle border border-outline rounded-lg p-4 flex flex-col gap-3">
                  <p className="text-[15px] font-semibold text-on-surface">Reference 2</p>
                  <div>
                    <label htmlFor="ref2-name" className="text-[12px] font-semibold text-on-surface-muted block mb-1">
                      Full name
                    </label>
                    <input
                      id="ref2-name"
                      type="text"
                      value={onboarding.reference2.name}
                      onChange={(e) => onUpdateReference('reference2', { name: e.target.value })}
                      className="w-full min-h-[44px] rounded border border-outline bg-surface px-3 text-[14px] text-on-surface"
                    />
                  </div>
                  <div>
                    <label htmlFor="ref2-role" className="text-[12px] font-semibold text-on-surface-muted block mb-1">
                      Relationship / role
                    </label>
                    <input
                      id="ref2-role"
                      type="text"
                      value={onboarding.reference2.role}
                      onChange={(e) => onUpdateReference('reference2', { role: e.target.value })}
                      className="w-full min-h-[44px] rounded border border-outline bg-surface px-3 text-[14px] text-on-surface"
                    />
                  </div>
                  <div>
                    <label htmlFor="ref2-phone" className="text-[12px] font-semibold text-on-surface-muted block mb-1">
                      Phone number
                    </label>
                    <input
                      id="ref2-phone"
                      type="tel"
                      value={onboarding.reference2.phone}
                      onChange={(e) => onUpdateReference('reference2', { phone: e.target.value })}
                      className="w-full min-h-[44px] rounded border border-outline bg-surface px-3 text-[14px] text-on-surface tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-surface-subtle border border-outline rounded-lg p-4">
                <p className="text-[12px] font-semibold text-on-surface">Work history (Plumbing · Kochi)</p>
                <p className="text-[14px] text-on-surface-muted mt-1">{onboarding.workHistory}</p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onSubmitOnboarding}
                  className="min-h-[44px] px-6 py-2.5 rounded bg-primary-action text-on-primary-action text-[14px] font-semibold hover:bg-primary transition-colors"
                >
                  Continue to submit
                </button>
              </div>
            </section>
          ) : (
            <section className="bg-surface border border-outline rounded-xl p-5 sm:p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-on-surface-muted">Application status</p>
                  <h2 className="text-[20px] leading-[28px] font-semibold text-on-surface mt-1">
                    {currentStatus === 'Under review' ? 'Submitted, under review' : currentStatus}
                  </h2>
                </div>
                <StatusTag label={currentStatus} tone={statusTone} />
              </div>

              <p className="text-[14px] text-on-surface-muted">
                {currentStatus === 'Approved'
                  ? 'Kochi Operations approved Mohan V. for Sunrise Nagar Lane 6 plumbing. The Lane 6 plumbing coverage gap is now closed.'
                  : 'Operations is reviewing Mohan V.’s identity evidence, work history, and two references for Sunrise Nagar Lane 6. Mohan is not publicly discoverable until approved.'}
              </p>

              {onboarding.lastDecisionReason && (
                <div className="bg-warning-container border border-terracotta rounded-lg p-4 text-[13px] text-on-warning-container">
                  <strong>Latest operations note:</strong> {onboarding.lastDecisionReason}
                </div>
              )}

              <div className="bg-surface-subtle border border-outline rounded-lg p-4">
                <p className="text-[12px] font-semibold text-on-surface mb-3">
                  Verification status lifecycle
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[13px]">
                  {VERIFICATION_LIFECYCLE.map((stage, idx) => {
                    const active = stage === currentStatus;
                    const activeClass =
                      stage === 'Approved'
                        ? 'bg-positive-container border-primary text-on-positive-container font-semibold'
                        : stage === 'Rejected' || stage === 'Revoked'
                        ? 'bg-error-container border-error text-on-error-container font-semibold'
                        : 'bg-warning-container border-terracotta text-on-warning-container font-semibold';
                    return (
                      <div
                        key={stage}
                        className={`p-2.5 rounded border ${
                          active
                            ? activeClass
                            : 'bg-surface border-outline text-on-surface-muted'
                        }`}
                      >
                        {idx + 1}. {stage}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
