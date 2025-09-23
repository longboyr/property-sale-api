import type { Cache } from 'cache-manager';
import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import { Property, PropertySearchResult } from './properties/types';
import { EventBusService } from './properties/event-bus.service';
export declare class PropertiesService {
    private readonly cache;
    private readonly events;
    constructor(cache: Cache, events: EventBusService);
    private readonly properties;
    addProperty(payload: CreatePropertyDto): Promise<Property>;
    search(query: SearchPropertiesDto): Promise<PropertySearchResult[]>;
    private getSuburbAvgKey;
    private getOrBuildSuburbAverages;
}
