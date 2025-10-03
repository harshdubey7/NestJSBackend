import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsArray,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { ModuleEnum } from 'src/enums/policy.enum';
import { TableNamesEnum } from 'src/enums/tableNames.enum';

export class CreateModuleRegistryDto {
  @ApiProperty({
    enum: ModuleEnum,
    description: 'The module to create the table for',
  })
  @IsEnum(ModuleEnum)
  module: ModuleEnum;

  @ApiProperty({
    enum: TableNamesEnum,
    description: 'The name of the table to create',
  })
  @IsEnum(TableNamesEnum)
  tableName: TableNamesEnum;

  // @ApiProperty({
  //   description: 'The columns to create in the table',
  // })
  // @IsArray()
  // @IsString({ each: true })
  // columns: string[];

  // @ApiProperty({
  //   description: 'Whether the table is active',
  // })
  // @IsBoolean()
  // @IsOptional()
  // isActive?: boolean;
}

export class UpdateModuleRegistryDto {
  @ApiPropertyOptional({ example: 'sales' })
  @IsString()
  @IsOptional()
  tableName?: string;

  @ApiPropertyOptional({ example: ['location', 'brand'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  columns?: string[];

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class GetModuleRegistryDto {
  @ApiProperty({
    enum: ModuleEnum,
    description: 'The module to get the tables for',
  })
  @IsEnum(ModuleEnum)
  module: ModuleEnum;
}
