import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Transaction,
  TransactionType,
} from '../transactions/entities/transaction.entity.js';

import { Budget } from '../budgets/entities/budget.entity.js';
import { SavingsGoal } from '../savings-goals/entities/savings-goal.entity.js';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,

    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,

    @InjectRepository(SavingsGoal)
    private readonly savingsGoalRepository: Repository<SavingsGoal>,
  ) {}

  async getSummary(userId: string) {
    const transactions = await this.transactionRepository.find({
      where: { userId },
      order: { transactionDate: 'DESC' },
    });

    const budgets = await this.budgetRepository.find({
      where: { userId },
    });

    const savingsGoals = await this.savingsGoalRepository.find({
      where: { userId },
    });

    const totalIncome = transactions
      .filter((item) => item.type === TransactionType.INCOME)
      .reduce((total, item) => total + Number(item.amount), 0);

    const totalExpense = transactions
      .filter((item) => item.type === TransactionType.EXPENSE)
      .reduce((total, item) => total + Number(item.amount), 0);

    const totalBudget = budgets.reduce(
      (total, item) => total + Number(item.limitAmount),
      0,
    );

    const totalSavingsTarget = savingsGoals.reduce(
      (total, item) => total + Number(item.targetAmount),
      0,
    );

    const totalSavings = savingsGoals.reduce(
      (total, item) => total + Number(item.currentAmount || 0),
      0,
    );

    return {
      balance: totalIncome - totalExpense,
      totalIncome,
      totalExpense,
      totalBudget,
      totalSavingsTarget,
      totalSavings,
      totalTransactions: transactions.length,
      recentTransactions: transactions.slice(0, 5),
    };
  }
}