import { IsOptional, IsString } from 'class-validator';

export class SearchPropertiesDto {
  @IsOptional()
  @IsString()
  suburb?: string;
}
