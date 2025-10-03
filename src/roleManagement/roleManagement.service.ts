import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize';
import { IUser } from 'src/interfaces/user.interface';
import { Role } from 'src/models/role.model';
import { UserRole } from 'src/models/userRole.model';
import { CreateRoleDto } from './dto/createRole.dto';
import { AssignRoleToUserDto } from './dto/roleManagement.dto';
import { PaginationDto } from 'src/common/pagination.dto';
import { User } from 'src/models/user.model';
import { RoleEnum } from 'src/enums/userRole.enum';
import { RolePolicy } from 'src/models/rolePolicy.model';
import { Policy } from 'src/models/policy.model';
import { RemoveRoleFromUserDto } from './dto/removeRoleFromUser.dto';

@Injectable()
export class RoleManagementService {
  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
    @InjectModel(Role)
    private readonly roleModel: typeof Role,
    @InjectModel(UserRole)
    private readonly userRoleModel: typeof UserRole,
    @InjectModel(User)
    private readonly userModel: typeof User,
  ) {}

  async createDatabaseRole(createRoleDto: CreateRoleDto, user: IUser) {
    const { name, description } = createRoleDto;
    const transaction = await this.sequelize.transaction();

    try {
      const dbRoleName = `role_${name.toLowerCase().replace(/\s+/g, '_')}`;

      // Create PostgreSQL role
      await this.sequelize.query(
        `
        DO $$ 
        BEGIN
          IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = '${dbRoleName}') THEN
            CREATE ROLE ${dbRoleName} LOGIN;
          END IF;
          
          GRANT CONNECT ON DATABASE ${process.env.POSTGRES_DB} TO ${dbRoleName};
          GRANT USAGE ON SCHEMA public TO ${dbRoleName};

          -- Grant access to system tables needed for role checking
          GRANT SELECT ON role_policies TO ${dbRoleName};
          GRANT SELECT ON user_roles TO ${dbRoleName};
          GRANT SELECT ON roles TO ${dbRoleName};
          GRANT SELECT ON module_registry TO ${dbRoleName};
          GRANT SELECT ON policies TO ${dbRoleName};
        END $$;
      `,
        { transaction },
      );

      // Create role record
      const role = await this.roleModel.create(
        {
          name: dbRoleName,
          description,
          createdBy: user.userId,
          updatedBy: user.userId,
        },
        { transaction },
      );

      await transaction.commit();
      return {
        message: 'Role created successfully',
        status: HttpStatus.CREATED,
        data: role,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async assignRoleToUser(
    assignRoleToUserDto: AssignRoleToUserDto,
    user: IUser,
  ) {
    const { userId, roleIds } = assignRoleToUserDto;
    const transaction = await this.sequelize.transaction();

    try {
      if (user.role !== RoleEnum.ADMIN) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }

      // Check if all roles exist
      const roles = await this.roleModel.findAll({
        where: {
          guid: roleIds,
          isDeleted: false,
        },
        transaction,
      });

      if (roles.length !== roleIds.length) {
        throw new HttpException(
          'One or more roles not found',
          HttpStatus.NOT_FOUND,
        );
      }

      // Check for existing assignments to avoid duplicates
      const existingAssignments = await this.userRoleModel.findAll({
        where: {
          userId,
          roleId: roleIds,
          isDeleted: false,
        },
        transaction,
      });

      const existingRoleIds = existingAssignments.map(
        (assignment) => assignment.roleId,
      );
      const newRoleIds = roleIds.filter((id) => !existingRoleIds.includes(id));

      // Create new role assignments using bulkCreate
      await this.userRoleModel.bulkCreate(
        newRoleIds.map((roleId) => ({
          userId,
          roleId,
          createdBy: user.userId,
          updatedBy: user.userId,
          isDeleted: false,
        })),
        { transaction },
      );

      await transaction.commit();

      return {
        message: 'Roles assigned to user successfully',
        status: HttpStatus.OK,
        data: {
          userId,
          assignedRoles: roles
            .filter((role) => newRoleIds.includes(role.guid))
            .map((role) => ({
              roleId: role.guid,
              roleName: role.name,
            })),
          skippedRoles: roles
            .filter((role) => existingRoleIds.includes(role.guid))
            .map((role) => ({
              roleId: role.guid,
              roleName: role.name,
              reason: 'Already assigned',
            })),
        },
      };
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(
        error.message || 'Failed to assign roles to user',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async removeRoleFromUser(
    removeRoleFromUserDto: RemoveRoleFromUserDto,
    user: IUser,
  ) {
    const { userId, roleIds } = removeRoleFromUserDto;
    const transaction = await this.sequelize.transaction();

    try {
      if (user.role !== RoleEnum.ADMIN) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }

      // Find all active role assignments
      const userRoles = await this.userRoleModel.findAll({
        where: {
          userId,
          roleId: roleIds,
          isDeleted: false,
        },
        include: [
          {
            model: Role,
            attributes: ['guid', 'name'],
            where: { isDeleted: false },
          },
          {
            model: User,
            attributes: ['email'],
          },
        ],
        transaction,
      });

      if (!userRoles.length) {
        throw new HttpException(
          'No active role assignments found for this user',
          HttpStatus.NOT_FOUND,
        );
      }

      // Soft delete all found role assignments
      await Promise.all(
        userRoles.map((userRole) =>
          userRole.update(
            {
              isDeleted: true,
              deletedBy: user.userId,
              deletedAt: new Date(),
            },
            { transaction },
          ),
        ),
      );

      await transaction.commit();

      return {
        message: 'Roles removed from user successfully',
        status: HttpStatus.OK,
        data: {
          userId,
          userEmail: userRoles[0].user.email,
          removedRoles: userRoles.map((ur) => ({
            roleId: ur.role.guid,
            roleName: ur.role.name,
          })),
          notFoundRoles: roleIds
            .filter((id) => !userRoles.find((ur) => ur.roleId === id))
            .map((id) => ({
              roleId: id,
              reason: 'Role assignment not found',
            })),
          removedBy: user.userId,
          removedAt: new Date(),
        },
      };
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(
        error.message || 'Failed to remove roles from user',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async listUserAccessDetails(pagination: PaginationDto, user: IUser) {
    try {
      const { offset = 0, limit = 10 } = pagination;

      if (user.role !== RoleEnum.ADMIN) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }

      const userRoles = await this.userRoleModel.findAll({
        where: {
          isDeleted: false,
        },
        include: [
          {
            model: User,
            attributes: ['guid', 'email', 'role', 'isActive'],
          },
          {
            model: Role,
            where: {
              isDeleted: false,
            },
            include: [
              {
                model: RolePolicy,
                where: {
                  isActive: true,
                  isDeleted: false,
                },
                required: false,
                include: [
                  {
                    model: Policy,
                    where: {
                      isDeleted: false,
                    },
                    attributes: ['name', 'rules'],
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
        offset,
        limit,
      });

      // Transform the data for a cleaner response
      const formattedData = userRoles.reduce((acc, userRole) => {
        const userId = userRole.user.guid;

        if (!acc[userId]) {
          acc[userId] = {
            userId: userRole.user.guid,
            email: userRole.user.email,
            systemRole: userRole.user.role,
            isActive: userRole.user.isActive,
            roles: [],
          };
        }

        const roleWithPolicies = {
          roleId: userRole.role.guid,
          roleName: userRole.role.name,
          policies:
            userRole.role.rolePolicies?.map((rp) => ({
              policyName: rp.policy.name,
              allowedModules: rp.policy.rules.allowedModules,
              tableAccess: rp.policy.rules.tableAccess,
            })) || [],
        };

        acc[userId].roles.push(roleWithPolicies);
        return acc;
      }, {});

      // Convert to array and get total count
      const totalCount = await this.userRoleModel.count({
        where: { isDeleted: false },
        distinct: true,
        col: 'userId',
      });

      return {
        message: 'User access details fetched successfully',
        status: HttpStatus.OK,
        data: {
          users: Object.values(formattedData),
          total: totalCount,
          offset,
          limit,
        },
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to fetch user access details',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async getUserAccessDetails(userId: string, requestingUser: IUser) {
    try {
      if (requestingUser.role !== RoleEnum.ADMIN) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }

      const userRoles = await this.userRoleModel.findAll({
        where: {
          userId,
          isDeleted: false,
        },
        include: [
          {
            model: User,
            attributes: ['guid', 'email', 'role', 'isActive'],
          },
          {
            model: Role,
            where: {
              isDeleted: false,
            },
            include: [
              {
                model: RolePolicy,
                where: {
                  isActive: true,
                  isDeleted: false,
                },
                required: false,
                include: [
                  {
                    model: Policy,
                    where: {
                      isDeleted: false,
                    },
                    attributes: ['name', 'rules'],
                    required: false,
                  },
                ],
              },
            ],
          },
        ],
      });

      if (!userRoles.length) {
        throw new HttpException(
          'User not found or has no roles assigned',
          HttpStatus.NOT_FOUND,
        );
      }

      // Transform the data using the same format as listUserAccessDetails
      const formattedData = userRoles.reduce((acc, userRole) => {
        if (!acc.userId) {
          acc = {
            userId: userRole.user.guid,
            email: userRole.user.email,
            systemRole: userRole.user.role,
            isActive: userRole.user.isActive,
            roles: [],
          };
        }

        const roleWithPolicies = {
          roleId: userRole.role.guid,
          roleName: userRole.role.name,
          policies:
            userRole.role.rolePolicies?.map((rp) => ({
              policyName: rp.policy.name,
              allowedModules: rp.policy.rules.allowedModules,
              tableAccess: rp.policy.rules.tableAccess,
            })) || [],
        };

        acc.roles.push(roleWithPolicies);
        return acc;
      }, {} as any);

      return {
        message: 'User access details fetched successfully',
        status: HttpStatus.OK,
        data: formattedData,
      };
    } catch (error) {
      throw new HttpException(
        error.message || 'Failed to fetch user access details',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  async deactivateUser(userId: string, requestingUser: IUser) {
    const transaction = await this.sequelize.transaction();

    try {
      if (requestingUser.role !== RoleEnum.ADMIN) {
        throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
      }

      // First, soft delete all role assignments
      const deletedRoles = await this.userRoleModel.update(
        {
          isDeleted: true,
          deletedBy: requestingUser.userId,
          deletedAt: new Date(),
        },
        {
          where: {
            userId,
            isDeleted: false,
          },
          returning: true,
          transaction,
        },
      );

      // Then, deactivate the user
      await this.userModel.update(
        {
          isActive: false,
          updatedBy: requestingUser.userId,
        },
        {
          where: {
            guid: userId,
          },
          transaction,
        },
      );

      await transaction.commit();

      return {
        message: 'User deactivated and roles removed successfully',
        status: HttpStatus.OK,
        data: {
          userId,
          rolesRemoved: deletedRoles[1]?.length || 0,
          deactivatedBy: requestingUser.userId,
          deactivatedAt: new Date(),
        },
      };
    } catch (error) {
      await transaction.rollback();
      throw new HttpException(
        error.message || 'Failed to deactivate user',
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }
}
