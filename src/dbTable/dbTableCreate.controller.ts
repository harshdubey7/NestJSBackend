import { Controller, Post, Query, ValidationPipe } from '@nestjs/common';
import { DbTableCreateService } from './dbTableCreate.service';
import { CreateTableDataDto } from './dto/dbTableCreate.dto';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('DB Table Create')
@Controller('db-table-create')
export class DbTableCreateController {
  constructor(private readonly dbTableCreateService: DbTableCreateService) {}

  @Post('sample-data')
  @ApiOperation({ summary: 'Create sample data for a table' })
  async createSampleData(
    @Query(new ValidationPipe()) createTableDataDto: CreateTableDataDto,
  ) {
    return await this.dbTableCreateService.createSampleData(createTableDataDto);
  }
}
