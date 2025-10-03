import {
  Model,
  Column,
  CreatedAt,
  UpdatedAt,
  DataType,
  AllowNull,
  Default,
} from 'sequelize-typescript';

export class Base<T> extends Model<T> {
  @Column
  createdBy: string;

  @CreatedAt
  createdAt: Date;

  @Column
  updatedBy: string;

  @UpdatedAt
  updatedAt: Date;

  @AllowNull
  @Column
  deletedBy: string;

  @AllowNull
  @Column
  deletedAt: Date;

  @Default(false)
  @Column(DataType.BOOLEAN)
  isDeleted: boolean;
}
