import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SavingsGoal } from './entities/savings-goal.entity.js';

@Injectable()
export class SavingsGoalsService {
  constructor(
    @InjectRepository(SavingsGoal)
    private readonly savingsGoalRepository: Repository<SavingsGoal>,
  ) {}

  async create(userId: string, data: Partial<SavingsGoal>) {
    const goal = this.savingsGoalRepository.create({
      ...data,
      userId,
      currentAmount: 0,
    });

    return this.savingsGoalRepository.save(goal);
  }

  async findAll(userId: string) {
    return this.savingsGoalRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, userId: string) {
    const goal = await this.savingsGoalRepository.findOne({
      where: { id, userId },
    });

    if (!goal) {
      throw new NotFoundException('Target tabungan tidak ditemukan');
    }

    return goal;
  }

 async updateProgress(
  id: string,
  userId: string,
  amount: number,
) {
  const goal = await this.findOne(id, userId);

  const currentAmount = Number(goal.currentAmount) || 0;

  goal.currentAmount = Math.min(
    currentAmount + Number(amount),
    Number(goal.targetAmount),
  );

  return this.savingsGoalRepository.save(goal);
}

  async remove(id: string, userId: string) {
    const goal = await this.findOne(id, userId);
    await this.savingsGoalRepository.remove(goal);
  }
}
