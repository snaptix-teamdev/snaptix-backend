import { configModule } from './core/config/config-module';
import { CoreModule } from './core/core.module';
import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { InfrastructureModule } from './infrastructure/infrastructure.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';

@Module({
  imports: [
    configModule,
    CoreModule,
    SubscriptionsModule,
    InfrastructureModule,
    CqrsModule.forRoot(),
  ],
})
export class AppModule {}
