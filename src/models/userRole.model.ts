import {
  Table,
  Column,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Base } from '../models/base.model';
import { Role } from './role.model';
import { User } from './user.model';

@Table({ tableName: 'user_roles' })
export class UserRole extends Base<UserRole> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  userId: string;

  @ForeignKey(() => Role)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  roleId: string;

  @BelongsTo(() => Role)
  role: Role;

  @BelongsTo(() => User)
  user: User;
}
