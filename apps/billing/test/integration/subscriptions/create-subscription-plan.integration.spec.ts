import { TestingModule, Test } from '@nestjs/testing';
import { CqrsModule } from '@nestjs/cqrs';

import { BillingPeriod, Currency, PlanTier } from '@snaptix/common';

import { configModule } from '../../../src/core/config/config-module';
import { PrismaModule } from '../../../src/infrastructure/prisma/prisma.module';
import { PrismaService } from '../../../src/infrastructure/prisma/prisma.service';
import { SubscriptionsModule } from '../../../src/modules/subscriptions/subscriptions.module';
import { SubscriptionsController } from '../../../src/modules/subscriptions/api/subscriptions.controller';

//TODO: убрать скип, когда настроем тестовое окружение
describe.skip('Create subscription plan integration', () => {
  let moduleRef: TestingModule;
  let controller: SubscriptionsController;
  let prisma: PrismaService;

  const payload = {
    tier: PlanTier.BUSINESS,
    billingPeriod: BillingPeriod.ONE_MONTH,
    priceMinor: 1_499,
    currency: Currency.USD,
  };

  beforeAll(async () => {
    moduleRef = await Test.createTestingModule({
      imports: [
        configModule,
        CqrsModule.forRoot(),
        PrismaModule,
        SubscriptionsModule,
      ],
    }).compile();

    await moduleRef.init();

    controller = moduleRef.get(SubscriptionsController);
    prisma = moduleRef.get(PrismaService);

    await prisma.subscriptionPlan.deleteMany({
      where: {
        tier: payload.tier,
        billingPeriod: payload.billingPeriod,
        currency: payload.currency,
      },
    });
  });

  afterAll(async () => {
    await prisma.subscriptionPlan.deleteMany({
      where: {
        tier: payload.tier,
        billingPeriod: payload.billingPeriod,
        currency: payload.currency,
      },
    });

    await moduleRef.close();
  });

  it('creates and saves a subscription plan', async () => {
    const result = await controller.createSubscriptionPlan(payload);

    expect(result).toEqual({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      id: expect.any(String),
    });

    const savedPlan = await prisma.subscriptionPlan.findUnique({
      where: {
        id: result.id,
      },
    });

    expect(savedPlan).toMatchObject({
      tier: payload.tier,
      billingPeriod: payload.billingPeriod,
      priceMinor: payload.priceMinor,
      currency: payload.currency,
      isActive: true,
    });
  });
});
