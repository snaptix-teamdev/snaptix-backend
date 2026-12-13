import { Injectable } from '@nestjs/common';
import { DomainException } from '@snaptix/common';
import { BILLING_ERRORS } from '@snaptix/contracts';
import { Prisma } from '../../../generated/prisma/client';
import { PrismaService } from '../../../infrastructure/prisma/prisma.service';
import { SubscriptionPlanConverter } from '../conventer/subscription.converter';
import { SubscriptionPlanEntity } from '../domain/subscription-plan.entity';
import { SubscriptionPlanKeyDto } from '../domain/dto/subscription-plan-key.dto';

function isActivePlanConflict(error: unknown): boolean {
  if (
    !(error instanceof Prisma.PrismaClientKnownRequestError) ||
    error.code !== 'P2002'
  ) {
    return false;
  }

  // PrismaPg reports the database column names in the adapter error.
  const adapterError = error.meta?.driverAdapterError as
    | { cause?: { constraint?: { fields?: string[] } } }
    | undefined;
  const fields = adapterError?.cause?.constraint?.fields;
  return fields?.join(',') === 'tier,billing_period,currency';
}

@Injectable()
export class SubscriptionPlanRepository {
  constructor(
    private prisma: PrismaService,
    private subscriptionPlanConverter: SubscriptionPlanConverter,
  ) {}

  async create(
    entity: SubscriptionPlanEntity,
  ): Promise<SubscriptionPlanEntity> {
    try {
      const result = await this.prisma.subscriptionPlan.create({
        data: {
          id: entity.id,
          tier: entity.tier,
          billingPeriod: entity.billingPeriod,
          priceMinor: entity.priceMinor,
          currency: entity.currency,
        },
      });
      return this.subscriptionPlanConverter.fromPrismaModelToEntity(result);
    } catch (error) {
      if (isActivePlanConflict(error)) {
        throw new DomainException(
          BILLING_ERRORS.SUBSCRIPTION_PLAN_ALREADY_EXISTS,
        );
      }
      throw error;
    }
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
