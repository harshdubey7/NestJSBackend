import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'production' })
export class Production extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @Column({
    type: DataType.DATE,
  })
  date: Date;

  @Column({
    type: DataType.STRING,
    comment: 'Item/Product',
  })
  item: string;

  @Column({
    type: DataType.STRING,
    comment: 'Item/Product Group',
  })
  itemGroup: string;

  @Column({
    type: DataType.STRING,
    comment: 'Item/Product Sub-Group',
  })
  itemSubGroup: string;

  @Column({
    type: DataType.DECIMAL(15, 2),
  })
  consumptionValue: number;

  @Column({
    type: DataType.INTEGER,
  })
  consumptionQty: number;

  @Column({
    type: DataType.INTEGER,
  })
  productionQty: number;

  @Column({
    type: DataType.DECIMAL(15, 2),
  })
  productionValue: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'rejection_quantity',
  })
  rejectionQuantity: number;

  @Column({
    type: DataType.DECIMAL(15, 2),
  })
  rejectionValue: number;
}
