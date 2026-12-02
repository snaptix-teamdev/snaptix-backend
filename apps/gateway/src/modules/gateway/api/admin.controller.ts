import { Controller, Post } from '@nestjs/common';

@Controller({ path: 'admin', version: '1' }) //УТОЧНИТЬ ГДЕ ПОСМОТРЕТЬ ПУТЬ - и или лучше разделять контроллеры по ресурсам админ: тарифы, платежи, подписки.
export class AdminSubscriptionPlansController {
  //проверка админ-роли
  @Post('subscription-plans')
  async createSubscriptionPlan(/* @Body() body: CreateSubscriptionPlanPayload */) {}
}
