import { TestingModule, Test } from '@nestjs/testing';
import { CqrsModule } from '@nestjs/cqrs';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import {
  BillingPeriod,
  Currency,
  DomainException,
  PlanTier,
} from '@snaptix/common';
import { BILLING_ERRORS } from '@snaptix/contracts';

import { configModule } from '../../../src/core/config/config-module';
import { PrismaModule } from '../../../src/infrastructure/prisma/prisma.module';
import { PrismaConfig } from '../../../src/infrastructure/prisma/prisma.config';
import { PrismaService } from '../../../src/infrastructure/prisma/prisma.service';
import { SubscriptionsModule } from '../../../src/modules/subscriptions/subscriptions.module';
import { SubscriptionsController } from '../../../src/modules/subscriptions/api/subscriptions.controller';
import { SubscriptionPlanEntity } from '../../../src/modules/subscriptions/domain/subscription-plan.entity';
import { SubscriptionPlanRepository } from '../../../src/modules/subscriptions/infrastructure/subscription-plan.repository';

jest.setTimeout(120_000);

describe('Create subscription plan integration', () => {
  let moduleRef: TestingModule;
  let controller: SubscriptionsController;
  let prisma: PrismaService;
  let repository: SubscriptionPlanRepository;
  let postgresContainer: StartedPostgreSqlContainer;

  const previousDatabaseUrl = process.env.POSTGRES_BILLING_URL;

  const payload = {
    tier: PlanTier.BUSINESS,
    billingPeriod: BillingPeriod.ONE_MONTH,
    priceMinor: 1_499,
    currency: Currency.USD,
  };

  beforeAll(async () => {
    postgresContainer = await new PostgreSqlContainer('postgres:17.9')
      .withDatabase('snaptix_billing_test')
      .start();

    const databaseUrl = postgresContainer.getConnectionUri();
    process.env.POSTGRES_BILLING_URL = databaseUrl;

    execFileSync(
      process.execPath,
      [
        join(process.cwd(), 'node_modules', 'prisma', 'build', 'index.js'),
        'migrate',
        'deploy',
        '--config=apps/billing/prisma/prisma.config.ts',
      ],
      {
        env: { ...process.env, POSTGRES_BILLING_URL: databaseUrl },
      },
    );

    moduleRef = await Test.createTestingModule({
      imports: [
        configModule,
        CqrsModule.forRoot(),
        PrismaModule,
        SubscriptionsModule,
      ],
    })
      .overrideProvider(PrismaConfig)
      .useValue({ POSTGRES_BILLING_URL: databaseUrl })
      .compile();

    await moduleRef.init();

    controller = moduleRef.get(SubscriptionsController);
    prisma = moduleRef.get(PrismaService);
    repository = moduleRef.get(SubscriptionPlanRepository);
  });

  beforeEach(async () => {
    await prisma.subscriptionPlan.deleteMany();
  });

  afterAll(async () => {
    try {
      await prisma?.$disconnect();
      await moduleRef?.close();
    } finally {
      try {
        await postgresContainer?.stop();
      } finally {
        if (previousDatabaseUrl === undefined) {
          delete process.env.POSTGRES_BILLING_URL;
        } else {
          process.env.POSTGRES_BILLING_URL = previousDatabaseUrl;
        }
      }
    }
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

  it('rejects another active plan even when the price changes', async () => {
    await controller.createSubscriptionPlan(payload);
    await expect(
      controller.createSubscriptionPlan({ ...payload, priceMinor: 2000 }),
    ).rejects.toMatchObject({
      error: BILLING_ERRORS.SUBSCRIPTION_PLAN_ALREADY_EXISTS,
    });
  });

  it('keeps multiple inactive prices and allows a new active plan', async () => {
    await prisma.subscriptionPlan.createMany({
      data: [500, 1000].map((priceMinor) => ({
        ...payload,
        priceMinor,
        isActive: false,
      })),
    });
    await controller.createSubscriptionPlan(payload);
    expect(await prisma.subscriptionPlan.count()).toBe(3);
  });

  it('allows a different billing period', async () => {
    await controller.createSubscriptionPlan(payload);
    await controller.createSubscriptionPlan({
      ...payload,
      billingPeriod: BillingPeriod.ONE_DAY,
    });
    expect(await prisma.subscriptionPlan.count()).toBe(2);
  });

  it('maps a concurrent insert conflict to the plan domain error', async () => {
    // Bypass the use case pre-check to exercise the database constraint.
    const results = await Promise.allSettled([
      repository.create(SubscriptionPlanEntity.create(payload)),
      repository.create(SubscriptionPlanEntity.create(payload)),
    ]);
    const failures = results.filter((result) => result.status === 'rejected');
    expect(failures).toHaveLength(1);
    expect(failures[0].reason).toBeInstanceOf(DomainException);
    expect(failures[0].reason).toMatchObject({
      error: BILLING_ERRORS.SUBSCRIPTION_PLAN_ALREADY_EXISTS,
    });
    expect(await prisma.subscriptionPlan.count()).toBe(1);
  });

  it('does not translate a duplicate primary key into a plan conflict', async () => {
    const saved = await repository.create(
      SubscriptionPlanEntity.create(payload),
    );
    saved.billingPeriod = BillingPeriod.ONE_DAY;
    await expect(repository.create(saved)).rejects.toMatchObject({
      code: 'P2002',
    });
  });
});
