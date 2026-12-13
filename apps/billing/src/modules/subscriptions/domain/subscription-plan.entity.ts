import {
  BillingPeriod,
  Currency,
  ISubscriptionPlan,
  PlanTier,
} from '@snaptix/common';
import { SubscriptionPlanDto } from './dto/create-subscription-plan.dto';

export class SubscriptionPlanEntity implements ISubscriptionPlan {
  id: string;
  tier: PlanTier;
  billingPeriod: BillingPeriod;
  priceMinor: number;
  currency: Currency;
  // externalProviderId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  private constructor() {}

  static create(dto: SubscriptionPlanDto): SubscriptionPlanEntity {
    const entity = new SubscriptionPlanEntity();

    entity.tier = dto.tier;
    entity.billingPeriod = dto.billingPeriod;
    entity.priceMinor = dto.priceMinor;
    entity.currency = dto.currency;
    // externalProviderId - ?

    return entity;
  }

  //метод преобразования энтити в модель
  static restore(model: ISubscriptionPlan): SubscriptionPlanEntity {
    const entity = new SubscriptionPlanEntity();

    Object.assign(entity, {
      ...model,
    });

    return entity;
  }
}
