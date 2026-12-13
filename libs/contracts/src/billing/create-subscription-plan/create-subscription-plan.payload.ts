import { SubscriptionPlanSchemas } from '../../schemas/subscription.plan.schemas';
import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const payload = z.object({
  tier: SubscriptionPlanSchemas.tier,
  billingPeriod: SubscriptionPlanSchemas.billingPeriod,
  priceMinor: SubscriptionPlanSchemas.priceMinor,
  currency: SubscriptionPlanSchemas.currency,
});

export class CreateSubscriptionPlanPayload extends createZodDto(payload) {}
