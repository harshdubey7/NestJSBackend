import { Module } from '@nestjs/common';
import { SequelizeModule, SequelizeModuleOptions } from '@nestjs/sequelize';
import { Role } from 'src/models/role.model';
import { UserRole } from 'src/models/userRole.model';

const sequelize: SequelizeModuleOptions = {
  host: process.env.POSTGRES_HOST,
  database: process.env.POSTGRES_DB,
  username: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  dialect: 'postgres',
  timezone: '+00:00',
  port: Number(process.env.POSTGRES_PORT),
  autoLoadModels: true,
  synchronize: true,
  dialectOptions: {
    useUTC: true,
    application_name: 'projas_app',
    sessionVariables: {
      'app.current_user_id': null,
      'app.is_admin': false,
    },
  },
};

@Module({
  imports: [
    SequelizeModule.forRoot(sequelize),
    SequelizeModule.forFeature([UserRole, Role]),
  ],
  controllers: [],
  providers: [],
  exports: [SequelizeModule],
})
export class SequelizeConfigModule {}
