import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'expenses' })
export class Expenses extends Model {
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
    field: 'expense_head',
  })
  expenseHead: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  expenses: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  amount: number;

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
}
