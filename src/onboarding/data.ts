import type { OnboardingStatus } from '../types';

export const ONBOARDING_STEPS = [
  { num: 1, label: 'Individual or business', summary: 'Individual tradesperson (sole operator)' },
  { num: 2, label: 'Personal details', summary: 'Mohan V. · Kochi, Ernakulam' },
  { num: 3, label: 'Mobile verification', summary: '+91 98470 ••310 (Verified via OTP)' },
  { num: 4, label: 'Email verification', summary: 'mohan.v••••@gmail.com (Verified)' },
  { num: 5, label: 'Identity evidence', summary: 'Aadhaar XXXX-XXXX-4819 · PAN ABCPX••••K' },
  { num: 6, label: 'Services (Plumbing)', summary: 'Mixer taps, fittings, tank lines, leak detection' },
  { num: 7, label: 'Lanes & availability (Lane 6)', summary: 'Sunrise Nagar Lane 6 · Mon–Sat 08:30–18:00' },
  { num: 8, label: 'Work history & credentials', summary: '7 years residential plumbing in Kochi' },
  { num: 9, label: 'References', summary: 'Two local references required for review' },
  { num: 10, label: 'Submit', summary: 'Submitted to Kochi Operations for verification' },
];

export const VERIFICATION_LIFECYCLE: OnboardingStatus[] = [
  'Draft',
  'Submitted',
  'Under review',
  'More information required',
  'Approved',
  'Rejected',
  'Suspended',
  'Revoked',
];
