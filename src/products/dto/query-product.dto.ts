import { IsOptional, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryProductDto {
  @IsOptional()
  @IsString()
  readonly category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  readonly minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  readonly maxPrice?: number;
}
