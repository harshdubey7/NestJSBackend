import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { RoleManagementController } from './roleManagement.controller';
import { RoleManagementService } from './roleManagement.service';
import { Role } from '../models/role.model';
import { UserRole } from '../models/userRole.model';
import { User } from 'src/models/user.model';

@Module({
  imports: [SequelizeModule.forFeature([Role, UserRole, User])],
  controllers: [RoleManagementController],
  providers: [RoleManagementService],
  exports: [RoleManagementService],
})
export class RoleManagementModule {}
