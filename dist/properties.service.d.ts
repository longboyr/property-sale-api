import { CreatePropertyDto } from './properties/dto/create-property.dto';
import { SearchPropertiesDto } from './properties/dto/search-properties.dto';
import { Property, PropertySearchResult } from './properties/types';
export declare class PropertiesService {
    private readonly properties;
    addProperty(payload: CreatePropertyDto): Property;
    search(query: SearchPropertiesDto): PropertySearchResult[];
}
