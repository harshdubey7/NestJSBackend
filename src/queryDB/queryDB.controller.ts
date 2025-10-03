import { Controller, Get, Req, Param, Post, Body } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
} from '@nestjs/swagger';
import { QueryDBService } from './queryDB.service';
import { Request } from 'express';
import { ExecuteQueryDto } from './dto/executeQuery.dto';

@ApiTags('queryDB')
@ApiBearerAuth('JWT-auth')
@Controller('queryDB')
export class QueryDBController {
  constructor(private readonly queryDBService: QueryDBService) {}

  @Get('tables')
  @ApiOperation({ summary: 'Get all tables' })
  async getTables(@Req() req: Request) {
    const user = req['user'];
    return this.queryDBService.getTables(user);
  }

  @Get('tables/:tableName/columns')
  @ApiOperation({ summary: 'Get columns for a specific table' })
  @ApiParam({ name: 'tableName', description: 'Name of the table' })
  async getTableColumns(
    @Param('tableName') tableName: string,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return this.queryDBService.getTableColumns(tableName, user);
  }

  @Get('tables/:tableName/data')
  @ApiOperation({ summary: 'Get data from a specific table' })
  @ApiParam({ name: 'tableName', description: 'Name of the table' })
  async getTableData(
    @Param('tableName') tableName: string,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return this.queryDBService.getTableData(tableName, user);
  }

  @Post('execute-query')
  @ApiOperation({
    summary: 'Execute complex query with joins and data reduction',
  })
  async executeQuery(@Body() queryDto: ExecuteQueryDto, @Req() req: Request) {
    const user = req['user'];
    return this.queryDBService.executeQuery(queryDto, user);
  }
}
