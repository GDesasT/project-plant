import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './modules/users/users.module';
import { CatalogsModule } from './modules/catalogs/catalogs.module';
import { MaintenanceModule } from './modules/maintenance/maintenance.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { LegacyDowntimeModule } from './modules/legacy-downtime/legacy-downtime.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    UsersModule,
    CatalogsModule,
    MaintenanceModule,
    AnalyticsModule,
    LegacyDowntimeModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
