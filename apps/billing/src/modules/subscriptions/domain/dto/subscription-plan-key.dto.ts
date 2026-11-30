import { ISubscriptionPlan } from '@snaptix/common';

export type SubscriptionPlanKeyDto = Pick<
  ISubscriptionPlan,
  'tier' | 'billingPeriod' | 'currency'
>;
