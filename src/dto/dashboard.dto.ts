import { IsString, IsOptional, IsDateString } from 'class-validator';

export class DashboardQueryDto {
  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsString()
  @IsOptional()
  warehouseId?: string;
}
