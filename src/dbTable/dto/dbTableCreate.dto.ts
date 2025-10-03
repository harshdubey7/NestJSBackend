import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TableNamesEnum } from 'src/enums/tableNames.enum';

export class CreateTableDataDto {
  @ApiProperty({
    enum: TableNamesEnum,
    description: 'The name of the table to create sample data for',
  })
  @IsEnum(TableNamesEnum)
  tableName: TableNamesEnum;
}
