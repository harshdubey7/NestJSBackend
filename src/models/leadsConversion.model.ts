import { Column, DataType, Model, Table } from 'sequelize-typescript';

@Table({ tableName: 'leads_conversion' })
export class LeadsConversion extends Model {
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
  period: Date;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'inquiries_leads',
  })
  inquiriesLeads: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  proposal: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'demo_site_visits',
  })
  demoSiteVisits: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  completed: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: 'property_location',
  })
  propertyLocation: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: 'mode_of_inquiry',
  })
  modeOfInquiry: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: 'person_in_charge',
  })
  personInCharge: string;
}
