
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  Transaction,
  TransactionType,
} from './entities/transaction.entity.js';

import { Budget } from '../budgets/entities/budget.entity.js';
import {
  Category,
  CategoryType,
} from '../categories/entities/category.entity.js';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,

    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,

    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  private async validateCategory(
    categoryId: string | null | undefined,
    type: TransactionType,
  ) {
    if (!categoryId) {
      return;
    }

    const category = await this.categoryRepository.findOne({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    const expectedType =
      type === TransactionType.INCOME
        ? CategoryType.INCOME
        : CategoryType.EXPENSE;

    if (category.type !== expectedType) {
      throw new BadRequestException(
        'Tipe kategori tidak sesuai dengan tipe transaksi',
      );
    }
  }

  private async adjustBudget(
    userId: string,
    transaction: Partial<Transaction>,
    delta: number,
  ) {
    if (
      transaction.type !== TransactionType.EXPENSE ||
      !transaction.categoryId ||
      !transaction.transactionDate
    ) {
      return;
    }

    const date = transaction.transactionDate.split('-');
    const year = Number(date[0]);
    const month = Number(date[1]);

    const budget = await this.budgetRepository.findOne({
      where: {
        userId,
        categoryId: transaction.categoryId,
        month,
        year,
      },
    });

    if (!budget) {
      return;
    }

    budget.spentAmount = Math.max(
      0,
      Number(budget.spentAmount) + delta,
    );

    await this.budgetRepository.save(budget);
  }

  async create(
    userId: string,
    data: Partial<Transaction>,
  ): Promise<Transaction> {
    await this.validateCategory(data.categoryId, data.type!);

    const transaction = this.transactionRepository.create({
      ...data,
      userId,
    });

    const savedTransaction =
      await this.transactionRepository.save(transaction);

    await this.adjustBudget(
      userId,
      savedTransaction,
      Number(savedTransaction.amount),
    );

    return savedTransaction;
  }

  async findAll(userId: string): Promise<Transaction[]> {
    return this.transactionRepository.find({
      where: { userId },
      relations: {
        category: true,
      },
      order: { transactionDate: 'DESC' },
    });
  }

  async findOne(id: string, userId: string): Promise<Transaction> {
    const transaction = await this.transactionRepository.findOne({
      where: { id, userId },
      relations: {
        category: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaksi tidak ditemukan');
    }

    return transaction;
  }

  async update(
    id: string,
    userId: string,
    data: Partial<Transaction>,
  ): Promise<Transaction> {
    const transaction = await this.findOne(id, userId);

    const oldTransaction = { ...transaction };

    const newType = data.type ?? transaction.type;
    const newCategoryId =
      data.categoryId === undefined
        ? transaction.categoryId
        : data.categoryId;

    await this.validateCategory(newCategoryId, newType);

    await this.adjustBudget(
      userId,
      oldTransaction,
      -Number(oldTransaction.amount),
    );

    Object.assign(transaction, data);

    const savedTransaction =
      await this.transactionRepository.save(transaction);

    await this.adjustBudget(
      userId,
      savedTransaction,
      Number(savedTransaction.amount),
    );

    return savedTransaction;
  }

  async remove(id: string, userId: string): Promise<void> {
    const transaction = await this.findOne(id, userId);

    await this.adjustBudget(
      userId,
      transaction,
      -Number(transaction.amount),
    );

    await this.transactionRepository.remove(transaction);
  }

  async getSummary(userId: string) {
    const transactions = await this.findAll(userId);

    const income = transactions
      .filter((item) => item.type === TransactionType.INCOME)
      .reduce((total, item) => total + Number(item.amount), 0);

    const expense = transactions
      .filter((item) => item.type === TransactionType.EXPENSE)
      .reduce((total, item) => total + Number(item.amount), 0);

    return {
      totalIncome: income,
      totalExpense: expense,
      balance: income - expense,
    };
  }
}
