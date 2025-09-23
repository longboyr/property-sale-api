"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertiesService = void 0;
const common_1 = require("@nestjs/common");
const cache_manager_1 = require("@nestjs/cache-manager");
const crypto_1 = require("crypto");
const event_bus_service_1 = require("./properties/event-bus.service");
let PropertiesService = class PropertiesService {
    cache;
    events;
    constructor(cache, events) {
        this.cache = cache;
        this.events = events;
    }
    properties = [];
    async addProperty(payload) {
        const property = {
            id: (0, crypto_1.randomUUID)(),
            address: payload.address,
            suburb: payload.suburb,
            salePrice: payload.salePrice,
            description: payload.description,
            createdAt: new Date(),
        };
        this.properties.push(property);
        await this.events.emit(event_bus_service_1.PROPERTY_CREATED, {
            suburb: property.suburb,
            price: property.salePrice,
        });
        return property;
    }
    async search(query) {
        const all = this.properties;
        const target = query.suburb
            ? all.filter((p) => p.suburb === query.suburb)
            : all.slice();
        if (target.length === 0)
            return [];
        const requestedSuburbs = Array.from(new Set(target.map((p) => p.suburb)));
        const suburbAgg = await this.getOrBuildSuburbAverages(requestedSuburbs, all);
        const epsilon = 1e-6;
        const getPosition = (price, suburb) => {
            const agg = suburbAgg.get(suburb);
            const avg = agg.sum / agg.count;
            if (Math.abs(price - avg) <= epsilon)
                return 'EQUAL';
            return price > avg ? 'ABOVE' : 'BELOW';
        };
        return target.map((p) => ({
            address: p.address,
            suburb: p.suburb,
            salePrice: p.salePrice,
            pricePosition: getPosition(p.salePrice, p.suburb),
            description: p.description,
        }));
    }
    getSuburbAvgKey(suburb) {
        return `suburb:avg:${suburb}`;
    }
    async getOrBuildSuburbAverages(suburbs, all) {
        const result = new Map();
        await Promise.all(suburbs.map(async (s) => {
            const cached = await this.cache.get(this.getSuburbAvgKey(s));
            if (cached) {
                result.set(s, cached);
            }
        }));
        const misses = suburbs.filter((s) => !result.has(s));
        if (misses.length > 0) {
            const fresh = new Map();
            for (const p of all) {
                const agg = fresh.get(p.suburb) ?? { sum: 0, count: 0 };
                agg.sum += p.salePrice;
                agg.count += 1;
                fresh.set(p.suburb, agg);
            }
            await Promise.all(misses.map(async (s) => {
                const agg = fresh.get(s) ?? { sum: 0, count: 0 };
                await this.cache.set(this.getSuburbAvgKey(s), agg, 86_400_000);
                result.set(s, agg);
            }));
        }
        return result;
    }
};
exports.PropertiesService = PropertiesService;
exports.PropertiesService = PropertiesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(cache_manager_1.CACHE_MANAGER)),
    __metadata("design:paramtypes", [Object, event_bus_service_1.EventBusService])
], PropertiesService);
//# sourceMappingURL=properties.service.js.map