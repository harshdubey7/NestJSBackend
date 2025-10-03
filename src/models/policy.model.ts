import { Table, Column, DataType, HasMany } from 'sequelize-typescript';
import { ModuleEnum, TableFilterOperatorEnum } from 'src/enums/policy.enum';
import { Base } from './base.model';
import { RolePolicy } from './rolePolicy.model';

@Table({ tableName: 'policies' })
export class Policy extends Base<Policy> {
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
    type: DataType.JSONB,
    allowNull: false,
  })
  rules: {
    allowedModules: ModuleEnum[];
    tableAccess?: {
      [tableName: string]: {
        filters: {
          column: string;
          operator: TableFilterOperatorEnum;
          value: any;
        }[];
      };
    };
  };

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  policyRole: string;

  @HasMany(() => RolePolicy)
  rolePolicies: RolePolicy[];
}
