
import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Budget } from './entities/budget.entity.js';

@Injectable()
export class BudgetsService {
  constructor(
    @InjectRepository(Budget)
    private readonly budgetRepository: Repository<Budget>,
  ) {}

  async create(userId: string, data: Partial<Budget>) {
    const existing = await this.budgetRepository.findOne({
      where: {
        userId,
        month: data.month,
        year: data.year,
        name: data.name,
      },
    });

    if (existing) {
      throw new ConflictException('Anggaran ini sudah dibuat');
    }

    const budget = this.budgetRepository.create({
      ...data,
      userId,
      spentAmount: 0,
    });

    return this.budgetRepository.save(budget);
  }

  async findAll(userId: string) {
    return this.budgetRepository.find({
      where: { userId },
      order: { year: 'DESC', month: 'DESC' },
    });
  }

  async findOne(id: string, userId: string) {
    const budget = await this.budgetRepository.findOne({
      where: { id, userId },
    });

    if (!budget) {
      throw new NotFoundException('Anggaran tidak ditemukan');
    }

    return budget;
  }

  async update(
    id: string,
    userId: string,
    data: Partial<Budget>,
  ) {
    const budget = await this.findOne(id, userId);

    Object.assign(budget, data);

    return this.budgetRepository.save(budget);
  }

  async remove(id: string, userId: string) {
    const budget = await this.findOne(id, userId);
    await this.budgetRepository.remove(budget);
  }
}
