import { Module } from '@nestjs/common';
import { SubscriptionsController } from './api/subscriptions.controller';
import { CreateSubscriptionPlanUseCase } from './application/commands/create-subscriptions-usecase';
import { SubscriptionPlanRepository } from './infrastructure/subscription-plan.repository';
import { SubscriptionPlanConverter } from './conventer/subscription.converter';

const commandHandler = [CreateSubscriptionPlanUseCase];

@Module({
  controllers: [SubscriptionsController],
  providers: [
    ...commandHandler,
    SubscriptionPlanRepository,
    SubscriptionPlanConverter,
  ],
})
export class SubscriptionsModule {}
