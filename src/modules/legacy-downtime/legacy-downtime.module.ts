import { Module } from '@nestjs/common';
import { LegacyDowntimeController } from './legacy-downtime.controller';
import { LegacyDowntimeService } from './legacy-downtime.service';

@Module({
  controllers: [LegacyDowntimeController],
  providers: [LegacyDowntimeService],
})
export class LegacyDowntimeModule {}
