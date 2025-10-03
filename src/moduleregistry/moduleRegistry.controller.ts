import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  ValidationPipe,
} from '@nestjs/common';
import { ModuleRegistryService } from './moduleRegistry.service';
import {
  CreateModuleRegistryDto,
  GetModuleRegistryDto,
  UpdateModuleRegistryDto,
} from './dto/moduleRegistry.dto';
import { Request } from 'express';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiTags('Module Registry')
@ApiBearerAuth('JWT-auth')
@Controller('module-registry')
export class ModuleRegistryController {
  constructor(private readonly moduleRegistryService: ModuleRegistryService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new module table mapping' })
  async create(
    @Query(new ValidationPipe())
    createDto: CreateModuleRegistryDto,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return await this.moduleRegistryService.create(createDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all module table mappings' })
  async findAll(
    @Query(new ValidationPipe()) query: GetModuleRegistryDto,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return await this.moduleRegistryService.findAll(query, user);
  }

  @Get(':guid')
  @ApiOperation({ summary: 'Get a module table mapping by guid' })
  async findOne(@Param('guid') guid: string, @Req() req: Request) {
    const user = req['user'];
    return await this.moduleRegistryService.findOne(guid, user);
  }

  @Put(':guid')
  @ApiOperation({ summary: 'Update a module table mapping by guid' })
  async update(
    @Param('guid') guid: string,
    @Body() updateDto: UpdateModuleRegistryDto,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return await this.moduleRegistryService.update(guid, updateDto, user);
  }

  @Delete(':guid')
  @ApiOperation({ summary: 'Delete a module table mapping by guid' })
  async remove(@Param('guid') guid: string, @Req() req: Request) {
    const user = req['user'];
    return await this.moduleRegistryService.remove(guid, user);
  }

  @Get('columns/:tableName')
  @ApiOperation({ summary: 'Get table columns by table name' })
  async getTableColumns(
    @Param('tableName') tableName: string,
    @Req() req: Request,
  ) {
    const user = req['user'];
    return await this.moduleRegistryService.getTableColumns(tableName, user);
  }
}
