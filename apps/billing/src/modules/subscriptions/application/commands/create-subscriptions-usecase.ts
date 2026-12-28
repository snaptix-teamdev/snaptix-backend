import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  BillingPeriod,
  Currency,
  DomainException,
  ISubscriptionPlan,
  PlanTier,
} from '@snaptix/common';
import { SubscriptionPlanRepository } from '../../infrastructure/subscription-plan.repository';
import { SubscriptionPlanEntity } from '../../domain/subscription-plan.entity';
import { BILLING_ERRORS } from '@snaptix/contracts';

export class CreateSubscriptionPlanCommand extends Command<
  Pick<ISubscriptionPlan, 'id'>
> {
  constructor(
    public tier: PlanTier,
    public billingPeriod: BillingPeriod,
    public priceMinor: number,
    public currency: Currency,
  ) {
    super();
  }
}

@CommandHandler(CreateSubscriptionPlanCommand)
export class CreateSubscriptionPlanUseCase implements ICommandHandler<CreateSubscriptionPlanCommand> {
  constructor(
    private readonly subscriptionPlanRepository: SubscriptionPlanRepository,
  ) {}

  async execute(
    command: CreateSubscriptionPlanCommand,
  ): Promise<Pick<ISubscriptionPlan, 'id'>> {
    const checkActivePlan =
      await this.subscriptionPlanRepository.findActivePlan({
        tier: command.tier,
        billingPeriod: command.billingPeriod,
        currency: command.currency,
      });

    if (checkActivePlan) {
      throw new DomainException(
        BILLING_ERRORS.SUBSCRIPTION_PLAN_ALREADY_EXISTS,
      );
    }

    const plan = SubscriptionPlanEntity.create({
      tier: command.tier,
      billingPeriod: command.billingPeriod,
      priceMinor: command.priceMinor,
      currency: command.currency,
    });

    const savedSubscriptionPlan =
      await this.subscriptionPlanRepository.create(plan);

    return { id: savedSubscriptionPlan.id };
  }
}
