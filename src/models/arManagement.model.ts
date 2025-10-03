import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'ar_management' })
export class ArManagement extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  customer: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  invoiceNumber: string;

  @Column({
    type: DataType.DECIMAL(15, 2),
    allowNull: false,
  })
  outstandingValue: number;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  dueDate: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  paymentTerms: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  age: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  ageingBuckets: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  date: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  currentDate: Date;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  location: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  state: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  zone: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  sbu: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  salesPerson: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  sbuHead: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  segment: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  brand: string;

  @Column({
    type: DataType.ENUM('Opening', 'Closing'),
    allowNull: false,
  })
  openingClosing: string;
}
