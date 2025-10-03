import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ArTrans } from 'src/models/arTrans.model';
import { CreateTableDataDto } from './dto/dbTableCreate.dto';
import { ArManagement } from 'src/models/arManagement.model';
import { Inventory } from '../models/inventory.model';
import { Production } from '../models/production.model';
import { TargetVsActual } from '../models/targetVsActual.model';
import { Sales } from 'src/models/sales.model';
import { Expenses } from '../models/expenses.model';
import { LeadsConversion } from 'src/models/leadsConversion.model';
import { TableNamesEnum } from 'src/enums/tableNames.enum';

@Injectable()
export class DbTableCreateService {
  constructor(
    @InjectModel(ArTrans)
    private arTransModel: typeof ArTrans,
    @InjectModel(ArManagement)
    private arManagementModel: typeof ArManagement,
    @InjectModel(Inventory)
    private inventoryModel: typeof Inventory,
    @InjectModel(Production)
    private productionModel: typeof Production,
    @InjectModel(TargetVsActual)
    private targetVsActualModel: typeof TargetVsActual,
    @InjectModel(Sales)
    private salesModel: typeof Sales,
    @InjectModel(Expenses)
    private expensesModel: typeof Expenses,
    @InjectModel(LeadsConversion)
    private leadsConversionModel: typeof LeadsConversion,
  ) {}

  async createSampleData(createTableDataDto: CreateTableDataDto) {
    try {
      const { tableName } = createTableDataDto;

      if (tableName === 'ar_trans') {
        const sampleData = this.generateArTransSampleData();
        await this.arTransModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      } else if (tableName === TableNamesEnum.AR_MANAGEMENT) {
        const sampleData = this.generateArManagementSampleData();
        await this.arManagementModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      } else if (tableName === TableNamesEnum.INVENTORY) {
        const sampleData = this.generateInventorySampleData();
        await this.inventoryModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      } else if (tableName === TableNamesEnum.PRODUCTION) {
        const sampleData = this.generateProductionSampleData();
        await this.productionModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      } else if (tableName === TableNamesEnum.TARGET_VS_ACTUALS) {
        const sampleData = this.generateTargetVsActualSampleData();
        await this.targetVsActualModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      } else if (tableName === TableNamesEnum.SALES) {
        const sampleData = this.generateSalesSampleData();
        await this.salesModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      } else if (tableName === TableNamesEnum.EXPENSES) {
        const sampleData = this.generateExpensesSampleData();
        await this.expensesModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      } else if (tableName === TableNamesEnum.LEADS_CONVERSION) {
        const sampleData = this.generateLeadsConversionSampleData();
        await this.leadsConversionModel.bulkCreate(sampleData);
        return {
          message: 'Sample data created successfully',
          status: HttpStatus.CREATED,
          count: sampleData.length,
        };
      }

      throw new HttpException(
        'Table not supported for sample data',
        HttpStatus.BAD_REQUEST,
      );
    } catch (error) {
      throw new HttpException(
        error.message,
        error.status || HttpStatus.BAD_REQUEST,
      );
    }
  }

  private generateArManagementSampleData() {
    const sampleData = [];
    const currentDate = new Date('2024-12-03');

    const locations = ['Loc1', 'Loc2', 'Loc3', 'Loc4', 'Loc5', 'Loc6'];
    const states = ['State1', 'State2', 'State3', 'State4', 'State5', 'State6'];
    const zones = ['Zone1', 'Zone2', 'Zone3', 'Zone4', 'Zone5'];
    const sbus = ['SBU1', 'SBU2', 'SBU3', 'SBU4', 'SBU5', 'SBU6'];
    const salesPersons = ['SP1', 'SP2', 'SP3', 'SP4', 'SP5', 'SP12'];
    const sbuHeads = ['RGH1', 'RGH2', 'RGH3'];
    const segments = ['Seg1', 'Seg2', 'Seg3'];
    const brands = ['Brand1', 'Brand2', 'Brand3', 'Brand4', 'Brand5'];

    for (let i = 1; i <= 20; i++) {
      const locationIndex = Math.floor(Math.random() * locations.length);
      const outstandingValue = Math.floor(Math.random() * 50000) + 10000;
      const paymentTerms = [12, 16, 22, 30, 45][Math.floor(Math.random() * 5)];

      // Generate random date within last 6 months
      const date = new Date(currentDate);
      date.setDate(date.getDate() - Math.floor(Math.random() * 180));

      const dueDate = new Date(date);
      dueDate.setDate(dueDate.getDate() + paymentTerms);

      // Calculate age in days
      const age = Math.floor(
        (currentDate.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
      );

      // Determine ageing bucket
      let ageingBucket;
      if (age <= 30) ageingBucket = '0-30 Days';
      else if (age <= 45) ageingBucket = '31-45 Days';
      else if (age <= 60) ageingBucket = '46-60 Days';
      else if (age <= 90) ageingBucket = '61-90 Days';
      else ageingBucket = '> 90 Days';

      sampleData.push({
        customer: `Cust${Math.floor(Math.random() * 15) + 1}`,
        invoiceNumber: `Invo${Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, '0')}`,
        outstandingValue,
        dueDate,
        paymentTerms,
        age,
        ageingBuckets: ageingBucket,
        date,
        currentDate,
        location: locations[locationIndex],
        state: states[locationIndex],
        zone: zones[Math.floor(Math.random() * zones.length)],
        sbu: sbus[Math.floor(Math.random() * sbus.length)],
        salesPerson:
          salesPersons[Math.floor(Math.random() * salesPersons.length)],
        sbuHead: sbuHeads[Math.floor(Math.random() * sbuHeads.length)],
        segment: segments[Math.floor(Math.random() * segments.length)],
        brand: brands[Math.floor(Math.random() * brands.length)],
        openingClosing: Math.random() > 0.5 ? 'Opening' : 'Closing',
      });
    }

    return sampleData;
  }

  private generateArTransSampleData() {
    const sampleData = [];
    const currentDate = new Date('2024-12-03');

    const locations = [
      'Loc1',
      'Loc2',
      'Loc3',
      'Loc4',
      'Loc5',
      'Loc6',
      'Loc7',
      'Loc8',
      'Loc9',
      'Loc10',
    ];
    const states = ['State1', 'State2', 'State3', 'State4', 'State5'];
    const zones = ['Zone1', 'Zone2', 'Zone3', 'Zone4', 'Zone5'];
    const sbus = ['SBU1', 'SBU2', 'SBU3', 'SBU4', 'SBU5', 'SBU6', 'SBU7'];
    const salesPersons = ['SP1', 'SP2', 'SP3', 'SP4', 'SP5', 'SP6', 'SP7'];
    const regionalHeads = ['RGH1', 'RGH2', 'RGH3'];
    const segments = ['Seg1', 'Seg2', 'Seg3'];
    const brands = ['Brand1', 'Brand2', 'Brand3', 'Brand4', 'Brand5', 'Brand6'];

    for (let i = 1; i <= 20; i++) {
      const locationIndex = Math.floor(Math.random() * locations.length);
      const invoiceValue = Math.floor(Math.random() * 50000) + 10000; // Random value between 10000 and 60000
      const paymentTerms = [7, 9, 14, 34, 39][Math.floor(Math.random() * 5)];

      // Generate invoice date (date)
      const date = new Date(currentDate);
      date.setDate(date.getDate() - Math.floor(Math.random() * 300)); // Random date within last 300 days

      // Calculate due date based on payment terms
      const dueDate = new Date(date);
      dueDate.setDate(dueDate.getDate() + paymentTerms);

      // Generate date of receipt (random date between invoice date and current date)
      const dateOfReceipt = new Date(date);
      dateOfReceipt.setDate(date.getDate() + Math.floor(Math.random() * 60)); // Random receipt within 60 days

      // Calculate payment velocity (days between invoice date and receipt date)
      const paymentVelocity = Math.floor(
        (dateOfReceipt.getTime() - date.getTime()) / (1000 * 60 * 60 * 24),
      );

      sampleData.push({
        customer: `Cust${Math.floor(Math.random() * 10) + 1}`,
        invoiceNumber: `Invo${Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, '0')}`,
        invoiceValue: invoiceValue,
        dueDate: dueDate,
        paymentTerms: paymentTerms,
        paid: invoiceValue, // All examples show fully paid invoices
        creditNote: null,
        date: date,
        currentDate: currentDate,
        location: locations[locationIndex],
        state: states[Math.floor(Math.random() * states.length)],
        zone: zones[Math.floor(Math.random() * zones.length)],
        sbu: sbus[Math.floor(Math.random() * sbus.length)],
        salesPerson:
          salesPersons[Math.floor(Math.random() * salesPersons.length)],
        regionalHead:
          regionalHeads[Math.floor(Math.random() * regionalHeads.length)],
        segment: segments[Math.floor(Math.random() * segments.length)],
        brand: brands[Math.floor(Math.random() * brands.length)],
        dateOfReceipt: dateOfReceipt,
        paymentVelocity: paymentVelocity,
        documentType: 'Invoice',
      });
    }

    return sampleData;
  }

  private generateInventorySampleData() {
    const sampleData = [];
    const currentDate = new Date('2024-12-03');

    const items = [
      'IPS1',
      'IPS2',
      'IPS3',
      'IPS4',
      'IPS5',
      'IPS6',
      'IPS7',
      'IPS8',
      'IPS9',
      'IPS10',
    ];
    const itemGroups = ['IGR1', 'IGR2', 'IGR3'];
    const itemSubGroups = ['IGSR1', 'IGSR2', 'IGSR3'];
    const uoms = ['Ltrs', 'Kgs', 'Pcs'];
    const categories = ['Cat1', 'Cat2', 'Cat3'];
    const locations = [
      'Loc1',
      'Loc2',
      'Loc3',
      'Loc4',
      'Loc5',
      'Loc6',
      'Loc7',
      'Loc8',
    ];
    const states = ['State1', 'State2', 'State3', 'State4', 'State5', 'State6'];

    for (let i = 1; i <= 20; i++) {
      const locationIndex = Math.floor(Math.random() * locations.length);
      const inwardDate = new Date(currentDate);
      inwardDate.setDate(
        inwardDate.getDate() - Math.floor(Math.random() * 240),
      ); // Random date within last 240 days

      // Calculate ageing days
      const ageingDays = Math.floor(
        (currentDate.getTime() - inwardDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      // Determine ageing bucket
      let ageingBucket;
      if (ageingDays <= 30) ageingBucket = '0-30 Days';
      else if (ageingDays <= 60) ageingBucket = '31-60 Days';
      else if (ageingDays <= 90) ageingBucket = '61-90 Days';
      else ageingBucket = '> 90 Days';

      const closingQty = Math.floor(Math.random() * 200) + 100;
      const rate = Math.floor(Math.random() * 50) + 20;
      const closingValue = closingQty * rate;

      sampleData.push({
        item: items[Math.floor(Math.random() * items.length)],
        itemGroup: itemGroups[Math.floor(Math.random() * itemGroups.length)],
        itemSubGroup:
          itemSubGroups[Math.floor(Math.random() * itemSubGroups.length)],
        uom: uoms[Math.floor(Math.random() * uoms.length)],
        category: categories[Math.floor(Math.random() * categories.length)],
        reservedStock: Math.floor(Math.random() * 150) + 100,
        closingQty,
        rate,
        closingValue,
        inwardDate,
        ageingDays,
        ageingBucket,
        expiredStock: ageingDays > 60 ? closingQty : null,
        manufacturedPurchased:
          Math.random() > 0.5 ? 'Manufactured' : 'Purchased',
        location: locations[locationIndex],
        state: states[locationIndex % states.length],
        currentDay: currentDate,
      });
    }

    return sampleData;
  }

  private generateProductionSampleData() {
    const sampleData = [];
    const currentDate = new Date('2024-12-03');

    // Production data with their specific values
    const productionData = [
      {
        date: '2024-04-16',
        item: 'IPS3',
        group: 'IGR2',
        subGroup: 'IGSR2',
        consumption: 11603,
        consumptionQty: 161,
        productionQty: 161,
        productionValue: 37596,
        rejectionQty: 18,
        rejectionValue: 4545,
      },
      {
        date: '2024-07-02',
        item: 'IPS5',
        group: 'IGR1',
        subGroup: 'IGSR2',
        consumption: 13830,
        consumptionQty: 191,
        productionQty: 191,
        productionValue: 43775,
        rejectionQty: 19,
        rejectionValue: 4177,
      },
      {
        date: '2024-04-25',
        item: 'IPS2',
        group: 'IGR3',
        subGroup: 'IGSR1',
        consumption: 29429,
        consumptionQty: 132,
        productionQty: 132,
        productionValue: 32182,
        rejectionQty: 17,
        rejectionValue: 3267,
      },
      {
        date: '2024-10-05',
        item: 'IPS9',
        group: 'IGR3',
        subGroup: 'IGSR3',
        consumption: 11023,
        consumptionQty: 242,
        productionQty: 230,
        productionValue: 37708,
        rejectionQty: 23,
        rejectionValue: 3657,
      },
      {
        date: '2024-10-14',
        item: 'IPS8',
        group: 'IGR2',
        subGroup: 'IGSR3',
        consumption: 12840,
        consumptionQty: 254,
        productionQty: 241,
        productionValue: 39827,
        rejectionQty: 25,
        rejectionValue: 4755,
      },
      {
        date: '2024-09-01',
        item: 'IPS2',
        group: 'IGR3',
        subGroup: 'IGSR1',
        consumption: 25382,
        consumptionQty: 122,
        productionQty: 122,
        productionValue: 45431,
        rejectionQty: 25,
        rejectionValue: 4620,
      },
      {
        date: '2024-10-22',
        item: 'IPS7',
        group: 'IGR2',
        subGroup: 'IGSR3',
        consumption: 17677,
        consumptionQty: 281,
        productionQty: 210,
        productionValue: 46105,
        rejectionQty: 21,
        rejectionValue: 4828,
      },
      {
        date: '2024-10-09',
        item: 'IPS8',
        group: 'IGR2',
        subGroup: 'IGSR3',
        consumption: 12406,
        consumptionQty: 123,
        productionQty: 104,
        productionValue: 30898,
        rejectionQty: 20,
        rejectionValue: 4814,
      },
      {
        date: '2024-07-23',
        item: 'IPS2',
        group: 'IGR3',
        subGroup: 'IGSR1',
        consumption: 17512,
        consumptionQty: 278,
        productionQty: 242,
        productionValue: 31628,
        rejectionQty: 17,
        rejectionValue: 3005,
      },
      {
        date: '2024-08-11',
        item: 'IPS7',
        group: 'IGR2',
        subGroup: 'IGSR3',
        consumption: 18783,
        consumptionQty: 298,
        productionQty: 203,
        productionValue: 35943,
        rejectionQty: 10,
        rejectionValue: 4895,
      },
      {
        date: '2024-08-14',
        item: 'IPS8',
        group: 'IGR2',
        subGroup: 'IGSR3',
        consumption: 19008,
        consumptionQty: 289,
        productionQty: 175,
        productionValue: 30203,
        rejectionQty: 13,
        rejectionValue: 3476,
      },
      {
        date: '2024-09-26',
        item: 'IPS1',
        group: 'IGR2',
        subGroup: 'IGSR2',
        consumption: 24728,
        consumptionQty: 113,
        productionQty: 113,
        productionValue: 34529,
        rejectionQty: 11,
        rejectionValue: 3979,
      },
      {
        date: '2024-11-24',
        item: 'IPS3',
        group: 'IGR2',
        subGroup: 'IGSR2',
        consumption: 11567,
        consumptionQty: 186,
        productionQty: 168,
        productionValue: 35835,
        rejectionQty: 21,
        rejectionValue: 4344,
      },
      {
        date: '2024-12-02',
        item: 'IPS3',
        group: 'IGR2',
        subGroup: 'IGSR2',
        consumption: 18064,
        consumptionQty: 149,
        productionQty: 149,
        productionValue: 42288,
        rejectionQty: 20,
        rejectionValue: 4610,
      },
      {
        date: '2024-09-03',
        item: 'IPS4',
        group: 'IGR1',
        subGroup: 'IGSR1',
        consumption: 21934,
        consumptionQty: 145,
        productionQty: 122,
        productionValue: 43802,
        rejectionQty: 22,
        rejectionValue: 3740,
      },
      {
        date: '2024-11-10',
        item: 'IPS4',
        group: 'IGR1',
        subGroup: 'IGSR1',
        consumption: 15016,
        consumptionQty: 263,
        productionQty: 263,
        productionValue: 47575,
        rejectionQty: 29,
        rejectionValue: 3276,
      },
      {
        date: '2024-04-30',
        item: 'IPS3',
        group: 'IGR2',
        subGroup: 'IGSR2',
        consumption: 24520,
        consumptionQty: 245,
        productionQty: 197,
        productionValue: 47299,
        rejectionQty: 21,
        rejectionValue: 3697,
      },
      {
        date: '2024-07-14',
        item: 'IPS5',
        group: 'IGR1',
        subGroup: 'IGSR2',
        consumption: 20324,
        consumptionQty: 223,
        productionQty: 223,
        productionValue: 31050,
        rejectionQty: 15,
        rejectionValue: 3387,
      },
      {
        date: '2024-08-04',
        item: 'IPS5',
        group: 'IGR1',
        subGroup: 'IGSR2',
        consumption: 14750,
        consumptionQty: 240,
        productionQty: 128,
        productionValue: 41702,
        rejectionQty: 16,
        rejectionValue: 3518,
      },
      {
        date: '2024-04-10',
        item: 'IPS9',
        group: 'IGR3',
        subGroup: 'IGSR3',
        consumption: 18281,
        consumptionQty: 289,
        productionQty: 198,
        productionValue: 33950,
        rejectionQty: 13,
        rejectionValue: 4539,
      },
    ];

    for (const data of productionData) {
      sampleData.push({
        date: new Date(data.date),
        item: data.item,
        itemGroup: data.group,
        itemSubGroup: data.subGroup,
        consumptionValue: data.consumption,
        consumptionQuantity: data.consumptionQty,
        productionQuantity: data.productionQty,
        productionValue: data.productionValue,
        rejectionQuantity: data.rejectionQty,
        rejectionValue: data.rejectionValue,
        currentDate: currentDate,
      });
    }

    return sampleData;
  }

  private generateTargetVsActualSampleData() {
    const sampleData = [];
    const currentDate = new Date('2024-12-03');

    const products = [
      'IPS1',
      'IPS2',
      'IPS3',
      'IPS4',
      'IPS5',
      'IPS6',
      'IPS7',
      'IPS8',
      'IPS9',
      'IPS10',
    ];
    const productGroups = ['IGR1', 'IGR2', 'IGR3'];
    const productSubGroups = ['IGSR1', 'IGSR2', 'IGSR3'];
    const uoms = ['Ltrs', 'Kgs', 'Pcs'];
    const customers = [
      'Cust1',
      'Cust2',
      'Cust3',
      'Cust4',
      'Cust5',
      'Cust6',
      'Cust7',
      'Cust8',
    ];
    const segments = ['Seg1', 'Seg2', 'Seg3'];
    const brands = ['Brand1', 'Brand2', 'Brand3', 'Brand4', 'Brand5', 'Brand6'];
    const locations = [
      'Loc1',
      'Loc2',
      'Loc3',
      'Loc4',
      'Loc5',
      'Loc6',
      'Loc7',
      'Loc8',
      'Loc9',
      'Loc10',
    ];
    const states = ['State1', 'State2', 'State3', 'State4', 'State5', 'State6'];
    const zones = ['Zone1', 'Zone2', 'Zone3', 'Zone4'];
    const sbus = ['SBU1', 'SBU2', 'SBU3', 'SBU4', 'SBU5', 'SBU6', 'SBU7'];
    const salesPersons = [
      'SP1',
      'SP2',
      'SP3',
      'SP4',
      'SP5',
      'SP6',
      'SP7',
      'SP8',
    ];
    const regionalHeads = ['RGH1', 'RGH2', 'RGH3'];

    // Product-specific target multipliers (to create realistic variations between actual and target)
    const targetMultipliers = {
      IPS1: 1.2,
      IPS2: 1.15,
      IPS3: 1.25,
      IPS4: 1.3,
      IPS5: 1.18,
      IPS6: 1.22,
      IPS7: 1.28,
      IPS8: 1.35,
      IPS9: 1.4,
      IPS10: 1.25,
    };

    for (let i = 1; i <= 20; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const locationIndex = Math.floor(Math.random() * locations.length);

      // Generate random quantity and revenue
      const quantity = Math.floor(Math.random() * 150) + 100; // Random quantity between 100 and 250
      const actualRevenue = Math.floor(Math.random() * 35000) + 15000; // Random revenue between 15000 and 50000

      // Calculate target with some variation
      const targetMultiplier = targetMultipliers[product];
      const target = Number((actualRevenue * targetMultiplier).toFixed(2));

      // Generate date within last 240 days
      const period = new Date(currentDate);
      period.setDate(period.getDate() - Math.floor(Math.random() * 240));

      sampleData.push({
        period,
        product,
        productGroup:
          productGroups[Math.floor(Math.random() * productGroups.length)],
        productSubGroup:
          productSubGroups[Math.floor(Math.random() * productSubGroups.length)],
        uom: uoms[Math.floor(Math.random() * uoms.length)],
        customer: customers[Math.floor(Math.random() * customers.length)],
        segment: segments[Math.floor(Math.random() * segments.length)],
        brand: brands[Math.floor(Math.random() * brands.length)],
        quantity,
        actualRevenue,
        target,
        location: locations[locationIndex],
        state: states[locationIndex % states.length],
        zone: zones[Math.floor(Math.random() * zones.length)],
        sbu: sbus[Math.floor(Math.random() * sbus.length)],
        salesPerson:
          salesPersons[Math.floor(Math.random() * salesPersons.length)],
        regionalHead:
          regionalHeads[Math.floor(Math.random() * regionalHeads.length)],
      });
    }

    return sampleData;
  }

  private generateSalesSampleData() {
    const sampleData = [];
    const currentDate = new Date('2024-12-03');

    const products = [
      'IPS1',
      'IPS2',
      'IPS3',
      'IPS4',
      'IPS5',
      'IPS6',
      'IPS7',
      'IPS8',
      'IPS9',
      'IPS10',
    ];
    const productGroups = ['IGR1', 'IGR2', 'IGR3'];
    const productSubGroups = ['IGSR1', 'IGSR2', 'IGSR3'];
    const uoms = ['Ltrs', 'Kgs', 'Pcs'];
    const locations = [
      'Loc1',
      'Loc2',
      'Loc3',
      'Loc4',
      'Loc5',
      'Loc6',
      'Loc7',
      'Loc8',
      'Loc9',
      'Loc10',
    ];
    const states = ['State1', 'State2', 'State3', 'State4', 'State5', 'State6'];
    const zones = ['Zone1', 'Zone2', 'Zone3', 'Zone4'];
    const sbus = ['SBU1', 'SBU2', 'SBU3', 'SBU4', 'SBU5', 'SBU6', 'SBU7'];
    const salesPersons = [
      'SP1',
      'SP2',
      'SP3',
      'SP4',
      'SP5',
      'SP6',
      'SP7',
      'SP8',
      'SP9',
      'SP11',
    ];
    const regionalHeads = ['RGH1', 'RGH2', 'RGH3'];
    const segments = ['Seg1', 'Seg2', 'Seg3'];
    const brands = ['Brand1', 'Brand2', 'Brand3', 'Brand4', 'Brand5', 'Brand6'];

    // Product-specific rates and costs
    const productRates = {
      IPS1: { rate: 56.16, unitCost: 52 },
      IPS2: { rate: 51.36, unitCost: 48 },
      IPS3: { rate: 54.6, unitCost: 52 },
      IPS4: { rate: 52.32, unitCost: 48 },
      IPS5: { rate: 27.5, unitCost: 25 },
      IPS6: { rate: 37.74, unitCost: 34 },
      IPS7: { rate: 73.14, unitCost: 69 },
      IPS8: { rate: 56.16, unitCost: 52 },
      IPS9: { rate: 27.5, unitCost: 25 },
      IPS10: { rate: 61.56, unitCost: 54 },
    };

    for (let i = 1; i <= 20; i++) {
      const product = products[Math.floor(Math.random() * products.length)];
      const quantity = Math.floor(Math.random() * 200) + 100; // Random quantity between 100 and 300
      const { rate, unitCost } = productRates[product];

      const revenue = quantity * rate;
      const cost = quantity * unitCost;
      const profit = revenue - cost;
      const unitProfit = rate - unitCost;
      const profitPercentage = unitProfit / rate;

      // Generate date
      const date = new Date(currentDate);
      date.setDate(date.getDate() - Math.floor(Math.random() * 240)); // Random date within last 240 days

      const locationIndex = Math.floor(Math.random() * locations.length);
      const customerId = Math.floor(Math.random() * 11) + 1; // 1 to 11

      sampleData.push({
        date: date,
        product: product,
        productGroup:
          productGroups[Math.floor(Math.random() * productGroups.length)],
        productSubGroup:
          productSubGroups[Math.floor(Math.random() * productSubGroups.length)],
        uom: uoms[Math.floor(Math.random() * uoms.length)],
        invoiceId: `Invo${Math.floor(Math.random() * 1000)
          .toString()
          .padStart(3, '0')}`,
        claimId: `ID${customerId}`,
        customer: `Cust${customerId}`,
        segment: segments[Math.floor(Math.random() * segments.length)],
        brand: brands[Math.floor(Math.random() * brands.length)],
        quantity: quantity,
        rate: rate,
        revenue: Number(revenue.toFixed(2)),
        cost: Number(cost.toFixed(2)),
        unitCost: unitCost,
        profit: Number(profit.toFixed(2)),
        unitProfit: Number(unitProfit.toFixed(2)),
        profitPercentage: Number(profitPercentage.toFixed(9)),
        discounts:
          Math.random() < 0.1 ? Number((revenue * 0.05).toFixed(2)) : null, // 10% chance of discount
        location: locations[locationIndex],
        state: states[locationIndex % states.length],
        zone: zones[Math.floor(Math.random() * zones.length)],
        sbu: sbus[Math.floor(Math.random() * sbus.length)],
        salesPerson:
          salesPersons[Math.floor(Math.random() * salesPersons.length)],
        regionalHead:
          regionalHeads[Math.floor(Math.random() * regionalHeads.length)],
      });
    }

    return sampleData;
  }

  private generateExpensesSampleData() {
    const sampleData = [];
    const currentDate = new Date('2024-01-01'); // All records are from January 1st, 2024

    const expensesData = [
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 5553782.44,
        location: 'Loc9',
        state: 'State4',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 1882497.49,
        location: 'Loc9',
        state: 'State4',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 4550168.78,
        location: 'Loc9',
        state: 'State4',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 2691990.54,
        location: 'Loc2',
        state: 'State2',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 4376734.06,
        location: 'Loc9',
        state: 'State4',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 3134827.48,
        location: 'Loc1',
        state: 'State1',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 4189500.79,
        location: 'Loc8',
        state: 'State3',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 1272259.84,
        location: 'Loc4',
        state: 'State4',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 2045130.65,
        location: 'Loc3',
        state: 'State3',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 7021801.05,
        location: 'Loc1',
        state: 'State1',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 2466367.34,
        location: 'Loc1',
        state: 'State1',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 33712510.24,
        location: 'Loc3',
        state: 'State3',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 1863260.81,
        location: 'Loc6',
        state: 'State6',
      },
      {
        head: 'Cl. Stock',
        expense: 'Closing Stock-PL',
        amount: 3386339.8,
        location: 'Loc6',
        state: 'State6',
      },
      {
        head: 'Op. Stock',
        expense: 'Opening Stock-PL',
        amount: -5313157.89,
        location: 'Loc8',
        state: 'State3',
      },
      {
        head: 'Op. Stock',
        expense: 'Opening Stock-PL',
        amount: -1429238.34,
        location: 'Loc2',
        state: 'State2',
      },
      {
        head: 'Op. Stock',
        expense: 'Opening Stock-PL',
        amount: -4307583.43,
        location: 'Loc8',
        state: 'State3',
      },
      {
        head: 'Op. Stock',
        expense: 'Opening Stock-PL',
        amount: -3088006.9,
        location: 'Loc7',
        state: 'State5',
      },
      {
        head: 'Op. Stock',
        expense: 'Opening Stock-PL',
        amount: -4551314.32,
        location: 'Loc5',
        state: 'State2',
      },
      {
        head: 'Op. Stock',
        expense: 'Opening Stock-PL',
        amount: -3087571.61,
        location: 'Loc9',
        state: 'State4',
      },
      {
        head: 'Op. Stock',
        expense: 'Opening Stock-PL',
        amount: -4377526.24,
        location: 'Loc5',
        state: 'State2',
      },
    ];

    for (const data of expensesData) {
      sampleData.push({
        date: currentDate,
        expenseHead: data.head,
        expenses: data.expense,
        amount: data.amount,
        location: data.location,
        state: data.state,
      });
    }

    return sampleData;
  }

  private generateLeadsConversionSampleData() {
    const sampleData = [
      {
        period: '2023-03-01',
        inquiries: 408,
        proposal: 66,
        visits: 48,
        completed: 6,
        location: 'Loc1',
        mode: 'Mode1',
        person: 'SBU2',
      },
      {
        period: '2023-04-01',
        inquiries: 182,
        proposal: 140,
        visits: 39,
        completed: 7,
        location: 'Loc8',
        mode: 'Mode1',
        person: 'SBU4',
      },
      {
        period: '2023-05-01',
        inquiries: 168,
        proposal: 107,
        visits: 32,
        completed: 9,
        location: 'Loc10',
        mode: 'Mode2',
        person: 'SBU2',
      },
      {
        period: '2023-06-01',
        inquiries: 209,
        proposal: 69,
        visits: 57,
        completed: 30,
        location: 'Loc9',
        mode: 'Mode5',
        person: 'SBU5',
      },
      {
        period: '2023-07-01',
        inquiries: 372,
        proposal: 82,
        visits: 52,
        completed: 9,
        location: 'Loc10',
        mode: 'Mode5',
        person: 'SBU2',
      },
      {
        period: '2023-08-01',
        inquiries: 191,
        proposal: 116,
        visits: 40,
        completed: 2,
        location: 'Loc7',
        mode: 'Mode1',
        person: 'SBU7',
      },
      {
        period: '2023-09-01',
        inquiries: 381,
        proposal: 107,
        visits: 36,
        completed: 23,
        location: 'Loc2',
        mode: 'Mode5',
        person: 'SBU1',
      },
      {
        period: '2023-10-01',
        inquiries: 157,
        proposal: 105,
        visits: 35,
        completed: 11,
        location: 'Loc2',
        mode: 'Mode3',
        person: 'SBU1',
      },
      {
        period: '2023-11-01',
        inquiries: 363,
        proposal: 65,
        visits: 33,
        completed: 6,
        location: 'Loc6',
        mode: 'Mode5',
        person: 'SBU6',
      },
      {
        period: '2023-12-01',
        inquiries: 268,
        proposal: 91,
        visits: 37,
        completed: 28,
        location: 'Loc10',
        mode: 'Mode1',
        person: 'SBU2',
      },
      {
        period: '2024-01-01',
        inquiries: 151,
        proposal: 101,
        visits: 41,
        completed: 1,
        location: 'Loc9',
        mode: 'Mode1',
        person: 'SBU5',
      },
      {
        period: '2024-02-01',
        inquiries: 278,
        proposal: 64,
        visits: 46,
        completed: 25,
        location: 'Loc5',
        mode: 'Mode2',
        person: 'SBU1',
      },
      {
        period: '2024-03-01',
        inquiries: 180,
        proposal: 74,
        visits: 50,
        completed: 18,
        location: 'Loc6',
        mode: 'Mode2',
        person: 'SBU6',
      },
      {
        period: '2024-04-01',
        inquiries: 414,
        proposal: 143,
        visits: 56,
        completed: 24,
        location: 'Loc8',
        mode: 'Mode5',
        person: 'SBU4',
      },
      {
        period: '2024-05-01',
        inquiries: 407,
        proposal: 141,
        visits: 34,
        completed: 6,
        location: 'Loc9',
        mode: 'Mode5',
        person: 'SBU5',
      },
      {
        period: '2024-06-01',
        inquiries: 490,
        proposal: 145,
        visits: 55,
        completed: 5,
        location: 'Loc9',
        mode: 'Mode1',
        person: 'SBU5',
      },
      {
        period: '2024-07-01',
        inquiries: 270,
        proposal: 106,
        visits: 32,
        completed: 12,
        location: 'Loc8',
        mode: 'Mode4',
        person: 'SBU4',
      },
      {
        period: '2024-08-01',
        inquiries: 321,
        proposal: 101,
        visits: 54,
        completed: 5,
        location: 'Loc4',
        mode: 'Mode5',
        person: 'SBU5',
      },
      {
        period: '2024-09-01',
        inquiries: 485,
        proposal: 60,
        visits: 59,
        completed: 12,
        location: 'Loc5',
        mode: 'Mode5',
        person: 'SBU1',
      },
      {
        period: '2024-10-01',
        inquiries: 466,
        proposal: 134,
        visits: 41,
        completed: 11,
        location: 'Loc1',
        mode: 'Mode4',
        person: 'SBU2',
      },
      {
        period: '2024-11-01',
        inquiries: 463,
        proposal: 60,
        visits: 45,
        completed: 26,
        location: 'Loc8',
        mode: 'Mode5',
        person: 'SBU4',
      },
      {
        period: '2024-12-01',
        inquiries: 172,
        proposal: 61,
        visits: 40,
        completed: 28,
        location: 'Loc4',
        mode: 'Mode1',
        person: 'SBU5',
      },
      {
        period: '2025-01-01',
        inquiries: 225,
        proposal: 63,
        visits: 37,
        completed: 19,
        location: 'Loc8',
        mode: 'Mode5',
        person: 'SBU4',
      },
      {
        period: '2025-02-01',
        inquiries: 252,
        proposal: 144,
        visits: 45,
        completed: 26,
        location: 'Loc6',
        mode: 'Mode3',
        person: 'SBU6',
      },
      {
        period: '2025-03-01',
        inquiries: 334,
        proposal: 105,
        visits: 44,
        completed: 11,
        location: 'Loc1',
        mode: 'Mode3',
        person: 'SBU2',
      },
    ].map((record) => ({
      period: new Date(record.period),
      inquiriesLeads: record.inquiries,
      proposal: record.proposal,
      demoSiteVisits: record.visits,
      completed: record.completed,
      propertyLocation: record.location,
      modeOfInquiry: record.mode,
      personInCharge: record.person,
    }));

    return sampleData;
  }
}
