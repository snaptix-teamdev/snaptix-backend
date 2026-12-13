import { BillingPeriod, Currency, PlanTier } from '@snaptix/common';
import z from 'zod';

export namespace SubscriptionPlanSchemas {
  export const tier = z.enum(PlanTier);
  export const billingPeriod = z.enum(BillingPeriod);
  export const currency = z.enum(Currency);
  export const priceMinor = z.number().int().positive().max(10_000_000);
}
