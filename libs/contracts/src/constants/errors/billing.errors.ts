import { IDomainError, ISubscriptionPlan } from '@snaptix/common';

export const BILLING_ERRORS = {
  SUBSCRIPTION_PLAN_ALREADY_EXISTS: {
    code: 'SUBSCRIPTION_PLAN_ALREADY_EXISTS',
    message: 'Active subscription plan already exists',
    httpCode: 409,
    field: null,
  },
} satisfies Record<string, IDomainError<ISubscriptionPlan>>;
