import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { PolicyController } from './policy.controller';
import { PolicyService } from './policy.service';
import { Policy } from '../models/policy.model';
import { ModuleRegistry } from '../models/moduleRegistry.model';
import { Role } from '../models/role.model';
import { RolePolicy } from '../models/rolePolicy.model';
import { UserRole } from 'src/models/userRole.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      Policy,
      ModuleRegistry,
      Role,
      RolePolicy,
      UserRole,
    ]),
  ],
  controllers: [PolicyController],
  providers: [PolicyService],
  exports: [PolicyService],
})
export class PolicyModule {}
