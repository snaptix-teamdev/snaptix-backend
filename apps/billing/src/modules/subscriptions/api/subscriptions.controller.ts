import { Body, Controller, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateSubscriptionPlanCommand } from '../application/commands/create-subscriptions-usecase';
import {
  BILLING_ROUTES,
  CreateSubscriptionPlanResponseDto,
  CreateSubscriptionPlanPayload,
} from '@snaptix/contracts';

@Controller(BILLING_ROUTES.SUBSCRIPTIONS.BASE)
export class SubscriptionsController {
  constructor(
    private commandBus: CommandBus,
    private queryBus: QueryBus,
  ) {}

  @Post(BILLING_ROUTES.SUBSCRIPTIONS.CREATE_PLAN)
  async createSubscriptionPlan(
    @Body() body: CreateSubscriptionPlanPayload,
  ): Promise<CreateSubscriptionPlanResponseDto> {
    return this.commandBus.execute(
      new CreateSubscriptionPlanCommand(
        body.tier,
        body.billingPeriod,
        body.priceMinor,
        body.currency,
      ),
    );
  }
}
