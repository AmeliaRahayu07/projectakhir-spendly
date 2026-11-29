
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TransactionsController } from './transactions.controller.js';
import { TransactionsService } from './transactions.service.js';
import { Transaction } from './entities/transaction.entity.js';
import { Budget } from '../budgets/entities/budget.entity.js';
import { Category } from '../categories/entities/category.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Transaction,
      Budget,
      Category,
    ]),
  ],
  controllers: [TransactionsController],
  providers: [TransactionsService],
})
export class TransactionsModule {}
