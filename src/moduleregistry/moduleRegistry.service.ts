import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  CreateModuleRegistryDto,
  GetModuleRegistryDto,
  UpdateModuleRegistryDto,
} from './dto/moduleRegistry.dto';
import { IUser } from 'src/interfaces/user.interface';
import { RoleEnum } from 'src/enums/userRole.enum';
import { InjectModel } from '@nestjs/sequelize';
import { ModuleRegistry } from 'src/models/moduleRegistry.model';

import { Sequelize } from 'sequelize-typescript';

@Injectable()
export class ModuleRegistryService {
  constructor(
    @InjectModel(ModuleRegistry)
    private moduleRegistryModel: typeof ModuleRegistry,
    private sequelize: Sequelize,
  ) {}

  async create(createDto: CreateModuleRegistryDto, user: IUser) {
    try {
      const { userId, role } = user;
      if (role !== RoleEnum.ADMIN) {
        throw new HttpException(
          'You are not authorized to create module table',
          HttpStatus.UNAUTHORIZED,
        );
      }
      //check if table exists
      const tableExists = await this.moduleRegistryModel.findOne({
        where: {
          tableName: createDto.tableName,
          isActive: true,
          isDeleted: false,
        },
      });
      if (tableExists) {
        throw new HttpException(
          `Table already exists under the module ${tableExists.module}`,
          HttpStatus.BAD_REQUEST,
        );
      }
      const columns = await this.getTableColumns(createDto.tableName, user);

      const moduleTable = await this.moduleRegistryModel.create({
        ...createDto,
        columns: columns.data,
        createdBy: userId,
        updatedBy: userId,
        isDeleted: false,
      });
      return {
        message: 'Module table created successfully',
        status: HttpStatus.CREATED,
        data: moduleTable,
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async findAll(query: GetModuleRegistryDto, user: IUser) {
    try {
      const { role } = user;
      const { module } = query;
      if (role !== RoleEnum.ADMIN) {
        throw new HttpException(
          'You are not authorized to get module tables',
          HttpStatus.UNAUTHORIZED,
        );
      }
      const where = { module, isActive: true, isDeleted: false };

      const moduleTables = await this.moduleRegistryModel.findAll({
        where,
        order: [['createdAt', 'DESC']],
      });
      return {
        message: 'Module tables fetched successfully',
        status: HttpStatus.OK,
        data: moduleTables,
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async findOne(guid: string, user: IUser) {
    try {
      const { role } = user;
      if (role !== RoleEnum.ADMIN) {
        throw new HttpException(
          'You are not authorized to get module table',
          HttpStatus.UNAUTHORIZED,
        );
      }
      const moduleTable = await this.moduleRegistryModel.findOne({
        where: { guid, isDeleted: false },
      });

      if (!moduleTable) {
        throw new HttpException('Module table not found', HttpStatus.NOT_FOUND);
      }

      return {
        message: 'Module table fetched successfully',
        status: HttpStatus.OK,
        data: moduleTable,
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async update(guid: string, updateDto: UpdateModuleRegistryDto, user: IUser) {
    const { role, userId } = user;
    if (role !== RoleEnum.ADMIN) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }
    const moduleTable = await this.moduleRegistryModel.findOne({
      where: { guid, isDeleted: false },
    });

    if (!moduleTable) {
      throw new HttpException('Module table not found', HttpStatus.NOT_FOUND);
    }

    await moduleTable.update({
      ...updateDto,
      updatedBy: userId,
    });

    return {
      message: 'Module table updated successfully',
      status: HttpStatus.OK,
      data: moduleTable,
    };
  }

  async remove(guid: string, user: IUser) {
    const { role, userId } = user;
    if (role !== RoleEnum.ADMIN) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }
    const moduleTable = await this.moduleRegistryModel.findOne({
      where: { guid, isDeleted: false },
    });

    if (!moduleTable) {
      throw new HttpException('Module table not found', HttpStatus.NOT_FOUND);
    }

    await moduleTable.update({
      isDeleted: true,
      deletedBy: userId,
      deletedAt: new Date(),
    });

    return {
      message: 'Module table deleted successfully',
      status: HttpStatus.OK,
    };
  }

  async getTableColumns(tableName: string, user: IUser) {
    if (user.role !== RoleEnum.ADMIN) {
      throw new HttpException(
        'You are not authorized to get table columns',
        HttpStatus.UNAUTHORIZED,
      );
    }
    const query = `
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = :tableName
        AND table_schema = 'public'
      `;

    const results = await this.sequelize.query(query, {
      replacements: { tableName },
      type: 'SELECT',
    });
    if (!results.length) {
      throw new HttpException('Table not found', HttpStatus.NOT_FOUND);
    }
    const columns = results.map((row: any) => row.column_name);
    return {
      message: 'Table columns fetched successfully',
      status: HttpStatus.OK,
      data: columns,
    };
  }
}
