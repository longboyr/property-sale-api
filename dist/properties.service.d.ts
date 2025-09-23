import type { Cache } from 'cache-manager';
import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import { Property, PropertySearchResult } from './properties/types';
export declare class PropertiesService {
    private readonly cache;
    constructor(cache: Cache);
    private readonly properties;
    addProperty(payload: CreatePropertyDto): Promise<Property>;
    search(query: SearchPropertiesDto): Promise<PropertySearchResult[]>;
    private getSuburbAvgKey;
    private getOrBuildSuburbAverages;
}
