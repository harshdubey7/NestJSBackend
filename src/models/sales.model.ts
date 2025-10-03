import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'sales' })
export class Sales extends Model {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  guid: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  date: Date;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Product/Item/Service',
  })
  product: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Product Type/Service Type/Procedures Group',
  })
  productGroup: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Product Type/Service Type Sub Group',
  })
  productSubGroup: string;

  @Column({
    type: DataType.ENUM('Ltrs', 'Kgs', 'Pcs'),
    allowNull: false,
  })
  uom: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  invoiceId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Claim ID/Patient ID/Customer ID',
  })
  claimId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    comment: 'Customers/Distributors/Wholesalers',
  })
  customer: string;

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
    type: DataType.INTEGER,
    allowNull: false,
  })
  quantity: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  rate: number;

  @Column({
    type: DataType.DECIMAL(15, 2),
    allowNull: false,
  })
  revenue: number;

  @Column({
    type: DataType.DECIMAL(15, 2),
    allowNull: false,
  })
  cost: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  unitCost: number;

  @Column({
    type: DataType.DECIMAL(15, 2),
    allowNull: false,
  })
  profit: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  unitProfit: number;

  @Column({
    type: DataType.DECIMAL(10, 9),
    allowNull: false,
  })
  profitPercentage: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  discounts: number;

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
}
