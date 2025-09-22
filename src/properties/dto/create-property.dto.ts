import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';

export class CreatePropertyDto {
  @IsString()
  @IsNotEmpty()
  address!: string;

  @IsString()
  @IsNotEmpty()
  suburb!: string;

  @IsNumber()
  @IsPositive()
  salePrice!: number;

  @IsString()
  @IsNotEmpty()
  description!: string;
}
