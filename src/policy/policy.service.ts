import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { QueryTypes, Sequelize } from 'sequelize';
import { RoleEnum } from 'src/enums/userRole.enum';
import { IUser } from 'src/interfaces/user.interface';
import { ModuleRegistry } from 'src/models/moduleRegistry.model';
import { Policy } from 'src/models/policy.model';
import { CreatePolicyDto } from './dto/createPolicy.dto';
import { RolePolicy } from 'src/models/rolePolicy.model';
import { TableFilter } from './dto/createPolicy.dto';
import { TableAccess } from './dto/createPolicy.dto';
import { TableFilterOperatorEnum } from 'src/enums/policy.enum';
import { UpdatePolicyDto } from './dto/updatePolicy.dto';
import { Role } from 'src/models/role.model';
import { AssignPolicyDto } from './dto/assignPolicy.dto';
import { UserRole } from 'src/models/userRole.model';

@Injectable()
export class PolicyService {
  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
    @InjectModel(Policy)
    private policyModel: typeof Policy,
    @InjectModel(RolePolicy)
    private rolePolicyModel: typeof RolePolicy,
    @InjectModel(ModuleRegistry)
    private moduleRegistry: typeof ModuleRegistry,
    @InjectModel(Role)
    private roleModel: typeof Role,
    @InjectModel(UserRole)
    private userRoleModel: typeof UserRole,
  ) {}

  async getPolicies(user: IUser) {
    if (user.role !== RoleEnum.ADMIN) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const policies = await this.policyModel.findAll({
      where: { isDeleted: false },
    });

    return {
      message: 'Policies retrieved successfully',
      status: HttpStatus.OK,
      data: policies,
    };
  }

  async getPolicy(id: string, user: IUser) {
    if (user.role !== RoleEnum.ADMIN) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const policy = await this.policyModel.findOne({
      where: { guid: id, isDeleted: false },
    });

    if (!policy) {
      throw new HttpException('Policy not found', HttpStatus.NOT_FOUND);
    }

    const allowedTables = await this.moduleRegistry.findAll({
      attributes: ['tableName'],
      where: {
        module: policy.rules.allowedModules,
        isActive: true,
        isDeleted: false,
      },
    });
    const tables = allowedTables.map((table) => table.tableName);
    policy.rules['allowedTables'] = tables;

    return {
      message: 'Policy retrieved successfully',
      status: HttpStatus.OK,
      data: policy,
    };
  }

  async createPolicy(body: CreatePolicyDto, user: IUser) {
    if (user.role !== RoleEnum.ADMIN) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const transaction = await this.sequelize.transaction();

    try {
      // 1. Validate modules and get tables
      const moduleTables = await this.moduleRegistry.findAll({
        where: {
          module: body.rules.allowedModules,
          isActive: true,
          isDeleted: false,
        },
        transaction,
      });

      if (!moduleTables.length) {
        throw new HttpException(
          'No tables found for the specified modules',
          HttpStatus.BAD_REQUEST,
        );
      }

      // 2. Validate table access configurations
      if (body.rules.tableAccess) {
        await this.validateTableAccess(body.rules.tableAccess, moduleTables);
      }

      // 3. Create policy database role with proper naming
      const policyRoleName = `policy_${body.name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}`;

      await this.sequelize.query(
        `
        DO $$ 
        BEGIN
          -- Create policy role
          CREATE ROLE ${policyRoleName} NOLOGIN;
          
          -- Grant basic permissions
          GRANT USAGE ON SCHEMA public TO ${policyRoleName};
          
          -- Grant SELECT on specific tables
          ${moduleTables
            .map(
              (table) =>
                `GRANT SELECT ON "${table.tableName}" TO ${policyRoleName};`,
            )
            .join('\n')}
        END $$;
      `,
        { transaction },
      );

      // 4. Create RLS policies for each table
      for (const table of moduleTables) {
        const specificAccess = body.rules.tableAccess?.[table.tableName];
        const policyName = `${policyRoleName}_${table.tableName}`;

        // Drop existing policy if exists
        await this.sequelize.query(
          `DROP POLICY IF EXISTS ${policyName} ON "${table.tableName}";`,
          { transaction },
        );

        // Create new policy with conditions
        const conditions = specificAccess
          ? this.buildPolicyConditions(specificAccess.filters)
          : 'true';

        await this.sequelize.query(
          `
          CREATE POLICY ${policyName} 
          ON "${table.tableName}"
          FOR SELECT
          TO ${policyRoleName}
          USING (${conditions});

          ALTER TABLE "${table.tableName}" ENABLE ROW LEVEL SECURITY;
        `,
          { transaction },
        );
      }

      // 5. Create policy record
      const policy = await this.policyModel.create(
        {
          name: body.name,
          rules: {
            allowedModules: body.rules.allowedModules,
            tableAccess: body.rules.tableAccess || {},
          },
          policyRole: policyRoleName,
          createdBy: user.userId,
          updatedBy: user.userId,
        },
        { transaction },
      );

      await transaction.commit();

      return {
        message: 'Policy created successfully',
        status: HttpStatus.CREATED,
        data: policy,
      };
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(
        error.message || 'Failed to create policy',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async assignPolicyToRole(assignPolicyDto: AssignPolicyDto, user: IUser) {
    const transaction = await this.sequelize.transaction();
    const { policyId, roleId } = assignPolicyDto;

    try {
      const [policy, role] = await Promise.all([
        this.policyModel.findOne({
          where: { guid: policyId, isDeleted: false },
          transaction,
        }),
        this.roleModel.findOne({
          where: { guid: roleId, isDeleted: false },
          transaction,
        }),
      ]);

      if (!policy || !role) {
        throw new HttpException(
          'Policy or Role not found',
          HttpStatus.NOT_FOUND,
        );
      }

      // Create policy-role association
      const rolePolicy = await this.rolePolicyModel.create(
        {
          roleId,
          policyId,
          createdBy: user.userId,
          updatedBy: user.userId,
          isDeleted: false,
        },
        { transaction },
      );

      // Grant policy permissions to role
      await this.sequelize.query(
        `GRANT ${policy.policyRole} TO ${role.name};`,
        {
          transaction,
        },
      );

      await transaction.commit();

      return {
        message: 'Policy assigned to role successfully',
        status: HttpStatus.OK,
        data: rolePolicy,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async updatePolicy(
    id: string,
    updatePolicyDto: UpdatePolicyDto,
    user: IUser,
  ) {
    if (user.role !== RoleEnum.ADMIN) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const transaction = await this.sequelize.transaction();

    try {
      const policy = await this.policyModel.findOne({
        where: { guid: id, isDeleted: false },
        transaction,
      });

      if (!policy) {
        throw new HttpException('Policy not found', HttpStatus.NOT_FOUND);
      }

      // Update database role policies if rules changed
      if (updatePolicyDto.rules) {
        // Get new tables and validate
        const newModuleTables = await this.moduleRegistry.findAll({
          where: {
            module: updatePolicyDto.rules.allowedModules,
            isActive: true,
            isDeleted: false,
          },
          transaction,
        });

        // Validation for table access
        if (updatePolicyDto.rules.tableAccess) {
          await this.validateTableAccess(
            updatePolicyDto.rules.tableAccess,
            newModuleTables,
          );
        }

        // Get all current tables to drop their policies
        const currentTables = await this.moduleRegistry.findAll({
          where: {
            module: policy.rules.allowedModules,
            isActive: true,
            isDeleted: false,
          },
          transaction,
        });

        // Drop existing policies for each table
        for (const table of currentTables) {
          await this.sequelize.query(
            `DROP POLICY IF EXISTS "${policy.policyRole}_${table.tableName}" ON "${table.tableName}";`,
            { transaction },
          );
        }

        // Revoke all existing permissions
        await this.sequelize.query(
          `
          DO $$ 
          BEGIN
            REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA public FROM ${policy.policyRole};
            GRANT USAGE ON SCHEMA public TO ${policy.policyRole};
          END $$;
          `,
          { transaction },
        );

        // Grant permissions and create policies for new tables
        for (const table of newModuleTables) {
          // Grant SELECT permission
          await this.sequelize.query(
            `GRANT SELECT ON "${table.tableName}" TO ${policy.policyRole};`,
            { transaction },
          );

          // Create new policy
          const specificAccess =
            updatePolicyDto.rules.tableAccess?.[table.tableName];
          const conditions = specificAccess
            ? this.buildPolicyConditions(specificAccess.filters)
            : 'true';

          await this.sequelize.query(
            `
            CREATE POLICY ${policy.policyRole}_${table.tableName} 
            ON "${table.tableName}"
            FOR SELECT
            TO ${policy.policyRole}
            USING (${conditions});

            ALTER TABLE "${table.tableName}" ENABLE ROW LEVEL SECURITY;
            `,
            { transaction },
          );
        }
      }

      // Update policy record
      await policy.update(
        {
          ...updatePolicyDto,
          updatedBy: user.userId,
        },
        { transaction },
      );

      await transaction.commit();

      return {
        message: 'Policy updated successfully',
        status: HttpStatus.OK,
        data: policy,
      };
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(
        error.message || 'Failed to update policy',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async deletePolicy(id: string, user: IUser) {
    if (user.role !== RoleEnum.ADMIN) {
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    }

    const transaction = await this.sequelize.transaction();

    try {
      const policy = await this.policyModel.findOne({
        where: { guid: id, isDeleted: false },
        transaction,
      });

      if (!policy) {
        throw new HttpException('Policy not found', HttpStatus.NOT_FOUND);
      }

      // Check if policy is in use
      const activePolicyAssignments = await this.rolePolicyModel.count({
        where: { policyId: id, isActive: true },
        transaction,
      });

      if (activePolicyAssignments > 0) {
        throw new HttpException(
          'Cannot delete policy that is currently assigned to users',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Soft delete policy
      await policy.update(
        {
          isDeleted: true,
          updatedBy: user.userId,
        },
        { transaction },
      );

      // Drop database role policies
      await this.sequelize.query(
        `DROP POLICY IF EXISTS ${policy.policyRole}_% ON ALL TABLES IN SCHEMA public;`,
        { transaction },
      );

      await transaction.commit();

      return {
        message: 'Policy deleted successfully',
        status: HttpStatus.OK,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  private async validateTableAccess(
    tableAccess: { [key: string]: TableAccess },
    moduleTables: ModuleRegistry[],
  ) {
    for (const [tableName, access] of Object.entries(tableAccess)) {
      const moduleTable = moduleTables.find((mt) => mt.tableName === tableName);

      if (!moduleTable) {
        throw new HttpException(
          `Table ${tableName} not found in allowed modules`,
          HttpStatus.BAD_REQUEST,
        );
      }
      // Validate filters
      if (access.filters?.length) {
        for (const filter of access.filters) {
          if (!moduleTable.columns.includes(filter.column)) {
            throw new HttpException(
              `Invalid column ${filter.column} for table ${tableName}`,
              HttpStatus.BAD_REQUEST,
            );
          }
        }
      }
    }
  }

  private buildPolicyConditions(filters: TableFilter[]): string {
    if (!filters || filters.length === 0) {
      return 'true';
    }

    let conditions = '';
    filters.forEach((filter, index) => {
      const value = this.formatFilterValue(filter.value);
      const quotedColumn = `"${filter.column}"`;
      let condition = '';

      switch (filter.operator) {
        case TableFilterOperatorEnum.EQUALS:
          condition = `${quotedColumn} = ${value}`;
          break;
        case TableFilterOperatorEnum.IN:
          condition = `${quotedColumn} = ANY(ARRAY[${value}])`;
          break;
        case TableFilterOperatorEnum.GREATER:
          condition = `${quotedColumn} > ${value}`;
          break;
        case TableFilterOperatorEnum.LESS:
          condition = `${quotedColumn} < ${value}`;
          break;
        case TableFilterOperatorEnum.GREATER_EQUALS:
          condition = `${quotedColumn} >= ${value}`;
          break;
        case TableFilterOperatorEnum.LESS_EQUALS:
          condition = `${quotedColumn} <= ${value}`;
          break;
        case TableFilterOperatorEnum.BETWEEN:
          const [start, end] = filter.value;
          condition = `${quotedColumn} BETWEEN ${this.formatFilterValue(start)} AND ${this.formatFilterValue(end)}`;
          break;
        case TableFilterOperatorEnum.LIKE:
          condition = `${quotedColumn} LIKE ${value}`;
          break;
        default:
          condition = 'true';
      }

      if (index === 0) {
        conditions = condition;
      } else {
        conditions += ` AND ${condition}`;
      }
    });

    return conditions;
  }

  private formatFilterValue(value: any): string {
    if (typeof value === 'function') {
      const result = value();
      return `'${result.toISOString()}'::timestamp`;
    }
    if (typeof value === 'string') {
      return `'${value}'`;
    }
    if (Array.isArray(value)) {
      return value.map((v) => `'${v}'`).join(',');
    }
    return value;
  }

  async getAllowedTables(dbRoles: string[]) {
    const query = `
      SELECT DISTINCT mr."tableName"
      FROM module_registry mr
      JOIN role_policies rp ON rp."roleId" = ANY(ARRAY[:roleIds]::uuid[])
      JOIN policies p ON p."guid" = rp."policyId"
      WHERE rp."isActive" = true 
      AND rp."isDeleted" = false
      AND p."isDeleted" = false
      AND mr."isActive" = true
      AND mr."isDeleted" = false
      AND mr.module::text = ANY(
        SELECT jsonb_array_elements_text(p.rules->'allowedModules')
      )
    `;

    const result = await this.sequelize.query(query, {
      replacements: { roleIds: dbRoles },
      type: QueryTypes.SELECT,
    });

    return result.map((row: any) => row.tableName);
  }
}
