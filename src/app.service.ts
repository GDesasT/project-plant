import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  health() {
    return {
      app: 'project-plant-api',
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
