import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import { PropertiesService } from './properties.service';
import type { Property, PropertySearchResult } from './properties/types';

@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  async create(@Body() dto: CreatePropertyDto): Promise<Property> {
    return this.propertiesService.addProperty(dto);
  }

  @Get()
  async search(
    @Query() query: SearchPropertiesDto,
  ): Promise<PropertySearchResult[]> {
    return this.propertiesService.search(query);
  }
}
