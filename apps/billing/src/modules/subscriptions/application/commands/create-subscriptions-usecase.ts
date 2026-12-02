import { Command, CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  BillingPeriod,
  Currency,
  ISubscriptionPlan,
  PlanTier,
} from '@snaptix/common/interfaces/billing/subscription-plan/subscription-plan.interface';
import { SubscriptionPlanRepository } from '../../infrastructure/subscription-plan.repository';
import { SubscriptionPlanEntity } from '../../domain/subscription-plan.entity';
import { DomainException } from '@snaptix/common';
import { BILLING_ERRORS } from '@snaptix/contracts/constants/errors/billing.errors';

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

// Сценарий - при создании тарифа:
// 1. Администратор создаёт тариф в Snaptix.
// 2. Billing вызывает API Stripe/Platega.
// 3. Платёжная система создаёт у себя объект тарифа или цены.
// 4. Она возвращает идентификатор, например price_123.
// 5. Мы сохраняем этот ID у себя как externalProviderId.

// И далее при покупке подписки:
// 1. Billing передаёт внешний ID тарифа платёжной системе.
// 2. Она создаёт платёж или подписку.
// 3. Пользователь оплачивает.
// 4. Платёжная система отправляет нам webhook об успехе или ошибке.
// 5. Billing обновляет наши Payment, SubscriptionPeriod и UserSubscription.
