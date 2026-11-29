import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsDateString,
  IsUUID,
  Min,
  MaxLength,
} from 'class-validator';

import { TransactionType } from '../entities/transaction.entity.js';

export class CreateTransactionDto {
  @IsEnum(TransactionType)
  type: TransactionType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  transactionDate: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
