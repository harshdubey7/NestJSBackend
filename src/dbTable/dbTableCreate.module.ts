import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { DbTableCreateController } from './dbTableCreate.controller';
import { DbTableCreateService } from './dbTableCreate.service';
import { ArTrans } from 'src/models/arTrans.model';
import { ArManagement } from 'src/models/arManagement.model';
import { Inventory } from 'src/models/inventory.model';
import { Production } from 'src/models/production.model';
import { TargetVsActual } from 'src/models/targetVsActual.model';
import { Sales } from 'src/models/sales.model';
import { Expenses } from 'src/models/expenses.model';
import { LeadsConversion } from 'src/models/leadsConversion.model';

@Module({
  imports: [
    SequelizeModule.forFeature([
      ArTrans,
      ArManagement,
      Inventory,
      Production,
      TargetVsActual,
      Sales,
      Expenses,
      LeadsConversion,
    ]),
  ],
  controllers: [DbTableCreateController],
  providers: [DbTableCreateService],
})
export class DbTableCreateModule {}
