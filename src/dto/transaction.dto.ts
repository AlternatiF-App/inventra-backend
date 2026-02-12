import { IsString, IsArray, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { TransactionType, TransactionStatus } from '../types/enums';

export class TransactionLineDto {
  @IsString()
  productId: string;

  quantity: number;

  unitCost: number;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class CreateTransactionDto {
  @IsEnum(TransactionType)
  type: TransactionType;

  @IsDateString()
  transactionDate: string;

  @IsString()
  warehouseId: string;

  @IsArray()
  lines: TransactionLineDto[];

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdateTransactionDto {
  @IsEnum(TransactionStatus)
  @IsOptional()
  status?: TransactionStatus;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class TransactionQueryDto {
  @IsString()
  @IsOptional()
  warehouseId?: string;

  @IsEnum(TransactionType)
  @IsOptional()
  type?: TransactionType;

  @IsEnum(TransactionStatus)
  @IsOptional()
  status?: TransactionStatus;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;
}
