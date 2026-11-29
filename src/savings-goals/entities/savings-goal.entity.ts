import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/entities/user.entity.js';

@Entity('savings_goals')
export class SavingsGoal {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  name: string;

@Column({
  type: 'decimal',
  precision: 15,
  scale: 2,
})
targetAmount: number;

@Column({
  type: 'decimal',
  precision: 15,
  scale: 2,
  default: 0,
})
currentAmount: number;

  @Column({ type: 'date', nullable: true })
  deadline: string | null;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @CreateDateColumn()
  createdAt: Date;
}