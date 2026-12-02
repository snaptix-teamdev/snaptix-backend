import { Body, Controller, Post } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CreateSubscriptionPlanPayload } from '@snaptix/contracts/billing/create-subscription-plan/create-subscription-plan.payload';
import { CreateSubscriptionPlanCommand } from '../application/commands/create-subscriptions-usecase';
import { CreateSubscriptionPlanResponseDto } from '@snaptix/contracts/billing/create-subscription-plan/create-subsc-plan.response-dto';

@Controller('subscriptions') //ВЫНЕСТИ В КОНСТАНТУ БИБЛИОТЕКУ
export class SubscriptionsController {
  constructor(
    private commandBus: CommandBus,
    private queryBus: QueryBus,
  ) {}

  @Post('plans')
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
