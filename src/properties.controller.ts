import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import { PropertiesService } from './properties.service';
import type { Property, PropertySearchResult } from './properties/types';

@ApiTags('properties')
@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Post()
  @ApiOperation({ summary: 'Add a property for sale' })
  @ApiResponse({ status: 201, description: 'Property created' })
  async create(@Body() dto: CreatePropertyDto): Promise<Property> {
    return this.propertiesService.addProperty(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Search properties, optionally by suburb' })
  @ApiResponse({ status: 200, description: 'List of properties' })
  async search(
    @Query() query: SearchPropertiesDto,
  ): Promise<PropertySearchResult[]> {
    return this.propertiesService.search(query);
  }
}
