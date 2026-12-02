import { ISubscriptionPlan } from '@snaptix/common';

export type SubscriptionPlanDto = Pick<
  ISubscriptionPlan,
  'tier' | 'billingPeriod' | 'priceMinor' | 'currency'
>;
