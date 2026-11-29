import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { BudgetsController } from './budgets.controller.js';
import { BudgetsService } from './budgets.service.js';
import { Budget } from './entities/budget.entity.js';
import { Category } from '../categories/entities/category.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Budget,
      Category,
    ]),
  ],
  controllers: [BudgetsController],
  providers: [BudgetsService],
})
export class BudgetsModule {}
