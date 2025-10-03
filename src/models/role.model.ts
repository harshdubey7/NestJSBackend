import { Table, Column, DataType, HasMany } from 'sequelize-typescript';
import { Base } from '../models/base.model';
import { RolePolicy } from './rolePolicy.model';

@Table({ tableName: 'roles' })
export class Role extends Base<Role> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  description: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive: boolean;

  @HasMany(() => RolePolicy)
  rolePolicies: RolePolicy[];
}
