import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsObject, IsOptional, IsEnum } from 'class-validator';
import { DataType, JoinType } from 'src/enums/queryDB.enum';

export class ExecuteQueryDto {
  @ApiProperty({ description: 'Main table name' })
  @IsString()
  mainTable: string;

  @ApiProperty({ description: 'Join table name', required: false })
  @IsString()
  @IsOptional()
  joinTable?: string;

  @ApiProperty({
    description: 'Selected columns for each table',
    example: {
      sales: [
        'date',
        'product',
        'productGroup',
        'quantity',
        'revenue',
        'cost',
        'profit',
        'location',
        'salesPerson',
      ],
      target_vs_actuals: [
        'period',
        'product',
        'target',
        'actualRevenue',
        'achievementPercentage',
      ],
    },
  })
  @IsObject()
  selectedColumns: { [key: string]: string[] };

  @ApiProperty({ enum: JoinType, required: false })
  @IsEnum(JoinType)
  @IsOptional()
  joinType?: JoinType;

  @ApiProperty({ description: 'Join condition', required: false })
  @IsString()
  @IsOptional()
  joinCondition?: string;

  @ApiProperty({ description: 'Date column for filtering', required: false })
  @IsString()
  @IsOptional()
  dateColumn?: string;

  @ApiProperty({ description: 'Start date for filtering', required: false })
  @IsString()
  @IsOptional()
  startDate?: string;

  @ApiProperty({ description: 'End date for filtering', required: false })
  @IsString()
  @IsOptional()
  endDate?: string;

  @ApiProperty({ enum: DataType, default: DataType.DEFAULT })
  @IsEnum(DataType)
  @IsOptional()
  dataType?: DataType = DataType.DEFAULT;
}
