import { Injectable } from '@nestjs/common';
import { ISubscriptionPlan, UniversalConverter } from '@snaptix/common';
import { SubscriptionPlanEntity } from '../domain/subscription-plan.entity';

const modelToEntity = (model: ISubscriptionPlan): SubscriptionPlanEntity =>
  SubscriptionPlanEntity.restore(model);

const entityToModel = (entity: SubscriptionPlanEntity): ISubscriptionPlan => ({
  id: entity.id,
  tier: entity.tier,
  billingPeriod: entity.billingPeriod,
  priceMinor: entity.priceMinor,
  currency: entity.currency,
  isActive: entity.isActive,
  updatedAt: entity.updatedAt,
  createdAt: entity.createdAt,
});

@Injectable()
export class SubscriptionPlanConverter extends UniversalConverter<
  SubscriptionPlanEntity,
  ISubscriptionPlan
> {
  constructor() {
    super(modelToEntity, entityToModel);
  }
}
