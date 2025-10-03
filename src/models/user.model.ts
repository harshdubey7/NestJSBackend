import { Column, Model, Table, DataType } from 'sequelize-typescript';
import { RoleEnum } from '../enums/userRole.enum';

@Table({ tableName: 'users' })
export class User extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @Column({
    type: DataType.STRING,
    unique: true,
    allowNull: false,
  })
  email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  password: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  otp: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  isActive: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  passwordUpdatedAt: Date;

  @Column({
    type: DataType.ENUM(...Object.values(RoleEnum)),
    defaultValue: RoleEnum.GUEST,
  })
  role: RoleEnum;
}
