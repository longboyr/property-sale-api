export type PricePosition = 'ABOVE' | 'BELOW' | 'EQUAL';
export interface Property {
    id: string;
    address: string;
    suburb: string;
    salePrice: number;
    description: string;
    createdAt: Date;
}
export interface PropertySearchResult {
    address: string;
    suburb: string;
    salePrice: number;
    pricePosition: PricePosition;
    description: string;
}
