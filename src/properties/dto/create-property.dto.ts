import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePropertyDto {
  @ApiProperty({ example: '559 Aparente St', description: 'Street address' })
  @IsString()
  @IsNotEmpty()
  address!: string;

  @ApiProperty({ example: 'South Cotabato', description: 'Suburb name' })
  @IsString()
  @IsNotEmpty()
  suburb!: string;

  @ApiProperty({
    example: 10000,
    description: 'Sale price',
  })
  @IsNumber()
  @IsPositive()
  salePrice!: number;

  @ApiProperty({ example: '3 beds house', description: 'Short description' })
  @IsString()
  @IsNotEmpty()
  description!: string;
}
