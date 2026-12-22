import { Body, Controller, Inject, Post } from '@nestjs/common';
import {
  BILLING_ROUTES,
  CreateSubscriptionPlanPayload,
  CreateSubscriptionPlanResponseDto,
} from '@snaptix/contracts';
import { BILLING_HTTP_CLIENT } from '../../constants/http-client.tokens';
import type { AxiosInstance } from 'axios';

@Controller({ path: 'admin/subscription-plans', version: '1' })
export class SubscriptionPlansAdminController {
  constructor(
    @Inject(BILLING_HTTP_CLIENT) private readonly billingClient: AxiosInstance,
  ) {}

  @Post()
  async createSubscriptionPlan(
    @Body() body: CreateSubscriptionPlanPayload,
  ): Promise<CreateSubscriptionPlanResponseDto> {
    const { BASE, CREATE_PLAN } = BILLING_ROUTES.SUBSCRIPTIONS;
    const url = `/${BASE}/${CREATE_PLAN}`;

    const response =
      await this.billingClient.post<CreateSubscriptionPlanResponseDto>(
        url,
        body,
      );

    return response.data;
  }
}
