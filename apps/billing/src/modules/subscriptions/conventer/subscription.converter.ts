import { Injectable } from '@nestjs/common';
import { ISubscriptionPlan, UniversalConverter } from '@snaptix/common';
import { SubscriptionPlanEntity } from '../domain/subscription-plan.entity';

//Это путь из базы в домен: Prisma вернула обычный объект - EntityConverter - Entity с методами и бизнес-логикой
//Получи Prisma-модель и восстанови из неё доменную entity
const modelToEntity = (model: ISubscriptionPlan): SubscriptionPlanEntity =>
  SubscriptionPlanEntity.restore(model);

//превращает entity в простой объект без методов
//Получи доменную entity и собери из неё обычный объект для слоя хранения.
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
