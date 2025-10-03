import {
  Table,
  Column,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { Base } from './base.model';
import { Policy } from './policy.model';
import { Role } from './role.model';

@Table({ tableName: 'role_policies' })
export class RolePolicy extends Base<RolePolicy> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @ForeignKey(() => Role)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  roleId: string;

  @ForeignKey(() => Policy)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  policyId: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive: boolean;

  @BelongsTo(() => Role)
  role: Role;

  @BelongsTo(() => Policy)
  policy: Policy;
}
