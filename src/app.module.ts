import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
// import { AppController } from './app.controller';
// import { AppService } from './app.service';
import { SequelizeConfigModule } from './dbModules/sequelize.module';
import { AppConfigModule } from './config.module';
import { HealthModule } from './healthCheck/health.module';
import { AuthModule } from './auth/auth.module';
import { JwtMiddleware } from './middleware/jwt.middleware';
import { RLSMiddleware } from './middleware/rls.middleware';
import { ModuleRegistryModule } from './moduleRegistry/moduleRegistry.module';
import { DbTableCreateModule } from './dbTable/dbTableCreate.module';
import { QueryDBModule } from './queryDB/queryDB.module';
import { PolicyModule } from './policy/policy.module';
import { RoleManagementModule } from './roleManagement/roleManagement.module';
@Module({
  imports: [
    AppConfigModule,
    SequelizeConfigModule,
    HealthModule,
    AuthModule,
    ModuleRegistryModule,
    DbTableCreateModule,
    QueryDBModule,
    PolicyModule,
    RoleManagementModule,
  ],
  // controllers: [AppController],
  // providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(JwtMiddleware, RLSMiddleware)
      .exclude(
        { path: 'health', method: RequestMethod.ALL },
        { path: 'auth/signup', method: RequestMethod.POST },
        { path: 'auth/signin', method: RequestMethod.POST },
        { path: 'auth/resend-otp', method: RequestMethod.POST },
        { path: 'auth/activate', method: RequestMethod.POST },
        { path: 'auth/forgot-password', method: RequestMethod.POST },
        { path: 'auth/reset-password', method: RequestMethod.POST },
        { path: 'auth/update-password', method: RequestMethod.POST },
        { path: 'auth/refresh-token', method: RequestMethod.POST },
        { path: 'db-table-create/sample-data', method: RequestMethod.POST },
      )
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
