import { IsString, IsNotEmpty, IsNumber, IsPositive, Min, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  readonly name: string;

  @IsString()
  @IsNotEmpty()
  readonly slug: string;

  @IsString()
  @IsNotEmpty()
  readonly category: string;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  readonly price: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  readonly stock: number;

  @IsOptional()
  @IsString()
  readonly description?: string;
}
