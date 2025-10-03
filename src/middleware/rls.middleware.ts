import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RoleEnum } from '../enums/userRole.enum';
import { Sequelize } from 'sequelize-typescript';
import { InjectModel } from '@nestjs/sequelize';
import { InjectConnection } from '@nestjs/sequelize';
import { UserRole } from '../models/userRole.model';
import { Role } from 'src/models/role.model';

@Injectable()
export class RLSMiddleware implements NestMiddleware {
  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
    @InjectModel(UserRole)
    private readonly userRoleModel: typeof UserRole,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const user = req['user'];

    if (!user) {
      next();
      return;
    }

    try {
      if (user.role === RoleEnum.ADMIN) {
        // Set admin flag for database
        await this.sequelize.query(
          `
          SELECT set_config('app.is_admin', 'true', true);
          SELECT set_config('app.current_user_id', :userId, true);
        `,
          {
            replacements: { userId: user.userId },
          },
        );
      } else {
        // Get user's active policies
        const userRoles = await this.userRoleModel.findAll({
          where: {
            userId: user.userId,
            isDeleted: false,
          },
          include: [
            {
              model: Role,
              where: { isDeleted: false },
            },
          ],
        });

        if (userRoles.length) {
          const roleQueries = userRoles
            .map((ur) => `SET ROLE ${ur.role.name};`)
            .join('\n');

          await this.sequelize.query(
            `
            ${roleQueries}
            SELECT set_config('app.is_admin', 'false', true);
            SELECT set_config('app.current_user_id', :userId, true);
          `,
            {
              replacements: { userId: user.userId },
            },
          );
          req['user'].dbRoles = userRoles.map((ur) => ur.role.guid);
        }
      }
      next();
    } catch (error) {
      next(error);
    }
  }
}
