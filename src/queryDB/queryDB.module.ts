import { Module } from '@nestjs/common';
import { QueryDBController } from './queryDB.controller';
import { QueryDBService } from './queryDB.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { ModuleRegistry } from '../models/moduleRegistry.model';
import { PolicyModule } from 'src/policy/policy.module';

@Module({
  imports: [SequelizeModule.forFeature([ModuleRegistry]), PolicyModule],
  controllers: [QueryDBController],
  providers: [QueryDBService],
  exports: [QueryDBService],
})
export class QueryDBModule {}
