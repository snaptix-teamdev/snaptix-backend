import { Injectable } from '@nestjs/common';
import { PrismaService } from 'apps/billing/src/infrastructure/prisma/prisma.service';
import { SubscriptionPlanConverter } from '../conventer/subscription.converter';
import { SubscriptionPlanEntity } from '../domain/subscription-plan.entity';
import { SubscriptionPlanKeyDto } from '../domain/dto/subscription-plan-key.dto';

@Injectable()
export class SubscriptionPlanRepository {
  constructor(
    private prisma: PrismaService,
    private subscriptionPlanConverter: SubscriptionPlanConverter,
  ) {}

  async create(
    entity: SubscriptionPlanEntity,
  ): Promise<SubscriptionPlanEntity> {
    const result = await this.prisma.subscriptionPlan.create({
      data: {
        id: entity.id,
        tier: entity.tier,
        billingPeriod: entity.billingPeriod,
        priceMinor: entity.priceMinor,
        currency: entity.currency,
      },
    });

    return this.subscriptionPlanConverter.fromPrismaModelToEntity({
      ...result,
      priceMinor: result.priceMinor,
    });
  }

  async findActivePlan(
    dto: SubscriptionPlanKeyDto,
  ): Promise<SubscriptionPlanEntity | null> {
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: {
        tier: dto.tier,
        billingPeriod: dto.billingPeriod,
        currency: dto.currency,
        isActive: true,
      },
    });

    if (!plan) return null;

    return this.subscriptionPlanConverter.fromPrismaModelToEntity({
      ...plan,
      priceMinor: plan.priceMinor,
    });
  }
}
