import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'ar_trans' })
export class ArTrans extends Model {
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
    unique: true,
    comment: 'Invoice Number/Doc Number/Booking ID',
  })
  invoiceNumber: string;

  @Column({
    type: DataType.DECIMAL(15, 2),
    allowNull: false,
  })
  invoiceValue: number;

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
    type: DataType.DECIMAL(15, 2),
    allowNull: false,
    defaultValue: 0,
  })
  paid: number;

  @Column({
    type: DataType.DECIMAL(15, 2),
    allowNull: true,
    comment: 'Credit Note/Adj',
  })
  creditNote: number;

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
    comment: 'Location/Region',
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
    comment: 'Regional Head/SBU Head',
  })
  regionalHead: string;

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
    type: DataType.DATE,
    allowNull: true,
  })
  dateOfReceipt: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  paymentVelocity: number;

  @Column({
    type: DataType.ENUM('Invoice', 'Credit Note'),
    allowNull: false,
    defaultValue: 'Invoice',
  })
  documentType: string;
}
