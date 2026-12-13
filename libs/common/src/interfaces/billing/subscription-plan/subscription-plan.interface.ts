export const PlanTier = {
  BUSINESS: 'BUSINESS',
} as const;

export type PlanTier = (typeof PlanTier)[keyof typeof PlanTier];

export const BillingPeriod = {
  ONE_DAY: 'ONE_DAY',
  SEVEN_DAYS: 'SEVEN_DAYS',
  ONE_MONTH: 'ONE_MONTH',
} as const;

export type BillingPeriod = (typeof BillingPeriod)[keyof typeof BillingPeriod];

export const Currency = {
  USD: 'USD',
} as const;

export type Currency = (typeof Currency)[keyof typeof Currency];

export interface ISubscriptionPlan {
  id: string;
  tier: PlanTier;
  billingPeriod: BillingPeriod;
  priceMinor: number;
  currency: Currency;
  // externalProviderId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
