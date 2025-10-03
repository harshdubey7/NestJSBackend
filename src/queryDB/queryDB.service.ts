import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Sequelize, QueryTypes } from 'sequelize';
import { IUser } from '../interfaces/user.interface';
import { RoleEnum } from '../enums/userRole.enum';
import { ModuleRegistry } from 'src/models/moduleRegistry.model';
import { PolicyService } from 'src/policy/policy.service';
import { ExecuteQueryDto } from './dto/executeQuery.dto';
import { DataReducer } from 'src/utils/dataReducer.util';
import { DataType } from 'src/enums/queryDB.enum';

@Injectable()
export class QueryDBService {
  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
    @InjectModel(ModuleRegistry)
    private readonly moduleRegistryModel: typeof ModuleRegistry,
    private readonly policyService: PolicyService,
  ) {}

  async getTables(user: IUser): Promise<any> {
    try {
      if (user.role === RoleEnum.GUEST) {
        throw new HttpException(
          'You are not authorized to get tables',
          HttpStatus.UNAUTHORIZED,
        );
      }
      // For admin users, return all active tables
      if (user.role === RoleEnum.ADMIN) {
        const result = await this.moduleRegistryModel.findAll({
          attributes: ['tableName'],
          where: {
            isActive: true,
            isDeleted: false,
          },
        });

        if (!result.length) {
          throw new HttpException('No tables found', HttpStatus.NOT_FOUND);
        }

        return {
          message: 'Tables fetched successfully',
          status: HttpStatus.OK,
          data: result.map((row: any) => row.tableName),
        };
      } else {
        if (!user.dbRoles) {
          throw new HttpException(
            'No roles found!, contact admin',
            HttpStatus.NOT_FOUND,
          );
        }
        const tables = await this.policyService.getAllowedTables(user.dbRoles);

        if (!tables.length) {
          throw new HttpException('No tables found', HttpStatus.NOT_FOUND);
        }

        return {
          message: 'Tables fetched successfully',
          status: HttpStatus.OK,
          data: tables,
        };
      }
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getTableColumns(tableName: string, user: IUser): Promise<any> {
    try {
      if (user.role === RoleEnum.GUEST) {
        throw new HttpException(
          'Guest users are not authorized to get columns',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const tables = await this.getTables(user);
      if (!tables.data.includes(tableName)) {
        throw new HttpException(
          'You are not authorized to get columns',
          HttpStatus.UNAUTHORIZED,
        );
      }
      const result = await this.moduleRegistryModel.findOne({
        attributes: ['columns'],
        where: {
          tableName: tableName,
          isActive: true,
          isDeleted: false,
        },
      });
      return {
        message: 'Columns fetched successfully',
        status: HttpStatus.OK,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getTableData(tableName: string, user: IUser): Promise<any> {
    const transaction = await this.sequelize.transaction();

    try {
      if (user.role === RoleEnum.GUEST) {
        throw new HttpException(
          'You are not authorized to get data',
          HttpStatus.UNAUTHORIZED,
        );
      }

      const result = await this.sequelize.query(
        `SELECT * FROM "${tableName}"`,
        {
          type: QueryTypes.SELECT,
          transaction,
        },
      );

      await this.sequelize.query('RESET ROLE', { transaction });

      await transaction.commit();
      return {
        message: 'Data fetched successfully',
        status: HttpStatus.OK,
        data: result,
      };
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async executeQuery(queryDto: ExecuteQueryDto, user: IUser): Promise<any> {
    try {
      if (user.role === RoleEnum.GUEST) {
        throw new HttpException(
          'You are not authorized to execute queries',
          HttpStatus.UNAUTHORIZED,
        );
      }

      // Verify table access
      const allowedTables = await this.getTables(user);
      const tables = [queryDto.mainTable];
      if (queryDto.joinTable) tables.push(queryDto.joinTable);

      for (const table of tables) {
        if (!allowedTables.data.includes(table)) {
          throw new HttpException(
            `You are not authorized to access table: ${table}`,
            HttpStatus.UNAUTHORIZED,
          );
        }
      }

      // Construct column list
      const mainColumns = queryDto.selectedColumns[queryDto.mainTable].map(
        (col) => `"${queryDto.mainTable}"."${col}" AS "${col}"`,
      );

      const joinColumns =
        queryDto.joinTable && queryDto.selectedColumns[queryDto.joinTable]
          ? queryDto.selectedColumns[queryDto.joinTable].map(
              (col) => `"${queryDto.joinTable}"."${col}" AS "${col}"`,
            )
          : [];

      const allColumns = [...mainColumns, ...joinColumns];

      // Construct query
      let query = `SELECT ${allColumns.join(', ')} FROM "${queryDto.mainTable}"`;

      if (queryDto.joinTable && queryDto.joinType && queryDto.joinCondition) {
        query += ` ${queryDto.joinType} "${queryDto.joinTable}" ON ${queryDto.joinCondition}`;
      }

      // Add date filtering
      if (queryDto.dateColumn && queryDto.startDate && queryDto.endDate) {
        const [dateTable, dateCol] = queryDto.dateColumn.split('.');
        if (dateTable && dateCol) {
          query += ` WHERE "${dateTable}"."${dateCol}" BETWEEN $1 AND $2`;
        }
      }

      // Execute query
      const result = await this.sequelize.query(query, {
        type: QueryTypes.SELECT,
        replacements: queryDto.dateColumn
          ? [queryDto.startDate, queryDto.endDate]
          : undefined,
      });

      let data = result;

      // Apply data reduction if needed
      if (queryDto.dataType === DataType.DEFAULT) {
        data = DataReducer.reduceDataset(data, {
          maxDataPoints: 100,
          preservePeaks: true,
          smoothingMethod: 'slidingWindow',
          smoothingWindow: 5,
          peakPreservationThreshold: 0.1,
        });
      } else if (
        queryDto.dataType === DataType.MONTHLY ||
        queryDto.dataType === DataType.YEARLY
      ) {
        data = this.processDataForPeriod(
          data,
          queryDto.dataType,
          queryDto.dateColumn,
        );
      }

      return {
        message: 'Query executed successfully',
        status: HttpStatus.OK,
        data,
      };
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  private processDataForPeriod(
    data: any[],
    period: DataType,
    dateColumn: string,
  ): any[] {
    const dateColumnName = dateColumn.split('.').pop();

    // Define an interface for the data structure
    interface DataRow {
      [key: string]: any;
    }

    // Group data by period with proper typing
    const groupedData = data.reduce<{ [key: string]: DataRow[] }>(
      (acc, row) => {
        const date = new Date(row[dateColumnName]);
        const key =
          period === DataType.MONTHLY
            ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
            : `${date.getFullYear()}`;

        if (!acc[key]) {
          acc[key] = [];
        }
        acc[key].push(row);
        return acc;
      },
      {},
    );

    // Calculate statistics with proper typing
    return Object.entries(groupedData).map(
      ([periodKey, periodData]: [string, DataRow[]]) => {
        const numericColumns = Object.keys(periodData[0]).filter(
          (key) =>
            typeof periodData[0][key] === 'number' && key !== dateColumnName,
        );

        const stats = numericColumns.reduce<{
          [key: string]: {
            highest: number | null;
            lowest: number | null;
            average: number | null;
          };
        }>((acc, column) => {
          const values = periodData
            .map((row: DataRow) => row[column])
            .filter(
              (val): val is number => typeof val === 'number' && !isNaN(val),
            );

          if (values.length > 0) {
            acc[column] = {
              highest: Math.max(...values),
              lowest: Math.min(...values),
              average:
                values.reduce((sum, val) => sum + val, 0) / values.length,
            };
          } else {
            acc[column] = { highest: null, lowest: null, average: null };
          }
          return acc;
        }, {});

        return {
          period: periodKey,
          ...stats,
        };
      },
    );
  }
}
