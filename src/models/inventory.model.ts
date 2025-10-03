import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'inventory' })
export class Inventory extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Item/Product',
  })
  item: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Item/Product Group',
  })
  itemGroup: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Item/Product Sub-Group',
  })
  itemSubGroup: string;

  @Column({
    type: DataType.ENUM('Ltrs', 'Kgs', 'Pcs'),
    allowNull: false,
  })
  uom: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  category: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  reservedStock: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  closingQty: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  rate: number;

  @Column({
    type: DataType.DECIMAL(15, 2),
    allowNull: false,
  })
  closingValue: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  inwardDate: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  ageingDays: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  ageingBucket: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    comment: 'Expired Stock',
  })
  expiredStock: number;

  @Column({
    type: DataType.ENUM('Manufactured', 'Purchased'),
    allowNull: false,
  })
  manufacturedPurchased: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Location/Region',
  })
  location: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  state: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  currentDay: Date;
}
