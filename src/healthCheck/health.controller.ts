import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckResult,
  HealthCheckService,
  SequelizeHealthIndicator,
} from '@nestjs/terminus';

@Controller('healthcheck')
export class HealthController {
  constructor(
    private healthCheck: HealthCheckService,
    private sequelizeHealth: SequelizeHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  async check(): Promise<HealthCheckResult> {
    return this.healthCheck.check([
      () => this.sequelizeHealth.pingCheck('postgresDB'),
    ]);
  }
}
