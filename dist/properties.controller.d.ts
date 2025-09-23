import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import { PropertiesService } from './properties.service';
import type { Property, PropertySearchResult } from './properties/types';
export declare class PropertiesController {
    private readonly propertiesService;
    constructor(propertiesService: PropertiesService);
    create(dto: CreatePropertyDto): Promise<Property>;
    search(query: SearchPropertiesDto): Promise<PropertySearchResult[]>;
}
