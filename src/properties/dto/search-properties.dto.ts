import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SearchPropertiesDto {
  @ApiPropertyOptional({ description: 'Filter by suburb', example: 'Richmond' })
  @IsOptional()
  @IsString()
  suburb?: string;
}
