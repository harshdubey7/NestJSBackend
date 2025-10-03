import { Column, Table, DataType } from 'sequelize-typescript';
import { ModuleEnum } from 'src/enums/policy.enum';
import { Base } from './base.model';

@Table({ tableName: 'module_registry' })
export class ModuleRegistry extends Base<ModuleRegistry> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @Column({
    type: DataType.ENUM(...Object.values(ModuleEnum)),
    allowNull: false,
  })
  module: ModuleEnum;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  tableName: string;

  @Column({
    type: DataType.JSONB,
    defaultValue: [],
  })
  columns: string[];

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  isActive: boolean;
}
