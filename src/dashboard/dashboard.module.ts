import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

import { Transaction } from '../transactions/entities/transaction.entity.js';
import { Budget } from '../budgets/entities/budget.entity.js';
import { SavingsGoal } from '../savings-goals/entities/savings-goal.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Transaction,
      Budget,
      SavingsGoal,
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
