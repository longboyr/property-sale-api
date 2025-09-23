import { IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePropertyDto {
  @ApiProperty({ example: '10 Main St', description: 'Street address' })
  @IsString()
  @IsNotEmpty()
  address!: string;

  @ApiProperty({ example: 'Richmond', description: 'Suburb name' })
  @IsString()
  @IsNotEmpty()
  suburb!: string;

  @ApiProperty({
    example: 900000,
    description: 'Sale price in cents or dollars',
  })
  @IsNumber()
  @IsPositive()
  salePrice!: number;

  @ApiProperty({ example: '3 bed townhouse', description: 'Short description' })
  @IsString()
  @IsNotEmpty()
  description!: string;
}
