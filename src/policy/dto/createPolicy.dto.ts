import {
  IsString,
  IsNotEmpty,
  ValidateNested,
  IsArray,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ModuleEnum, TableFilterOperatorEnum } from 'src/enums/policy.enum';

export class TableFilter {
  @ApiProperty({
    description: 'Column name to apply filter on',
    example: 'salesPerson',
  })
  @IsString()
  @IsNotEmpty()
  column: string;

  @ApiProperty({
    enum: TableFilterOperatorEnum,
    description: 'Filter operator',
    example: 'equals',
  })
  @IsEnum(TableFilterOperatorEnum)
  operator: TableFilterOperatorEnum;

  @ApiProperty({
    description:
      'Filter value (can be string, number, array based on operator)',
    example: 'SP1',
  })
  value: any;
}

export class TableAccess {
  @ApiProperty({
    type: [TableFilter],
    description: 'Array of filters to apply on the table',
  })
  @ValidateNested({ each: true })
  @Type(() => TableFilter)
  filters: TableFilter[];
}

export class PolicyRules {
  @ApiProperty({
    enum: ModuleEnum,
    isArray: true,
    example: [ModuleEnum.SALES, ModuleEnum.INVENTORY],
    description: 'Array of allowed modules',
  })
  @IsArray()
  @IsEnum(ModuleEnum, { each: true })
  allowedModules: ModuleEnum[];

  @ApiProperty({
    type: 'object',
    additionalProperties: {
      type: 'object',
      $ref: '#/components/schemas/TableAccess',
    },
    description: 'Table-specific access rules',
    example: {
      sales: {
        filters: [
          {
            column: 'salesPerson',
            operator: 'in',
            value: ['SP3', 'SP4'],
          },
          {
            column: 'location',
            operator: 'equals',
            value: 'Loc1',
          },
        ],
      },
    },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TableAccess)
  tableAccess?: {
    [tableName: string]: TableAccess;
  };
}

export class CreatePolicyDto {
  @ApiProperty({
    description: 'Name of the policy',
    example: 'sales_inventory',
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: PolicyRules,
    description: 'Access rules for the policy',
  })
  @ValidateNested()
  @Type(() => PolicyRules)
  rules: PolicyRules;
}
