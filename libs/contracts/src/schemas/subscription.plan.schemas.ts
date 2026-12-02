import {
  BillingPeriod,
  Currency,
  PlanTier,
} from '@snaptix/common/interfaces/billing/subscription-plan/subscription-plan.interface';
import z from 'zod';

//используем - это схемы кот. переиспользуются в других схемах - записали здесь, чтобы переиспользовать
export namespace SubscriptionPlanSchemas {
  export const tier = z.enum(PlanTier);
  export const billingPeriod = z.enum(BillingPeriod);
  export const currency = z.enum(Currency);
  export const priceMinor = z.number().int().positive().max(10_000_000);
}
