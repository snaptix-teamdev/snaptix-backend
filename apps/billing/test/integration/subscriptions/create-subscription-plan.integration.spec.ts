import { TestingModule, Test } from '@nestjs/testing';
import { CqrsModule } from '@nestjs/cqrs';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

import { BillingPeriod, Currency, PlanTier } from '@snaptix/common';

import { configModule } from '../../../src/core/config/config-module';
import { PrismaModule } from '../../../src/infrastructure/prisma/prisma.module';
import { PrismaService } from '../../../src/infrastructure/prisma/prisma.service';
import { SubscriptionsModule } from '../../../src/modules/subscriptions/subscriptions.module';
import { SubscriptionsController } from '../../../src/modules/subscriptions/api/subscriptions.controller';

jest.setTimeout(120_000);

describe('Create subscription plan integration', () => {
  let moduleRef: TestingModule;
  let controller: SubscriptionsController;
  let prisma: PrismaService;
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

    const prismaExecutable = join(
      process.cwd(),
      'node_modules',
      '.bin',
      process.platform === 'win32' ? 'prisma.cmd' : 'prisma',
    );

    execFileSync(
      prismaExecutable,
      [
        'db',
        'push',
        '--config=apps/billing/prisma/prisma.config.ts',
        '--url',
        databaseUrl,
      ],
      {
        env: { ...process.env, POSTGRES_BILLING_URL: databaseUrl },
        stdio: 'inherit',
        shell: process.platform === 'win32',
      },
    );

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
    try {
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
});
