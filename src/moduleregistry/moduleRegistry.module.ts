import { Module } from '@nestjs/common';
import { ModuleRegistryController } from './moduleRegistry.controller';
import { ModuleRegistryService } from './moduleRegistry.service';
import { ModuleRegistry } from 'src/models/moduleRegistry.model';
import { SequelizeModule } from '@nestjs/sequelize';

@Module({
  imports: [SequelizeModule.forFeature([ModuleRegistry])],
  controllers: [ModuleRegistryController],
  providers: [ModuleRegistryService],
  exports: [ModuleRegistryService],
})
export class ModuleRegistryModule {}
