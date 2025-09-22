"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PropertiesService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
let PropertiesService = class PropertiesService {
    properties = [];
    addProperty(payload) {
        const property = {
            id: (0, crypto_1.randomUUID)(),
            address: payload.address,
            suburb: payload.suburb,
            salePrice: payload.salePrice,
            description: payload.description,
            createdAt: new Date(),
        };
        this.properties.push(property);
        return property;
    }
    search(query) {
        const all = this.properties;
        const target = query.suburb
            ? all.filter((p) => p.suburb === query.suburb)
            : all.slice();
        if (target.length === 0)
            return [];
        const suburbAgg = new Map();
        for (const p of all) {
            const agg = suburbAgg.get(p.suburb) ?? { sum: 0, count: 0 };
            agg.sum += p.salePrice;
            agg.count += 1;
            suburbAgg.set(p.suburb, agg);
        }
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
};
exports.PropertiesService = PropertiesService;
exports.PropertiesService = PropertiesService = __decorate([
    (0, common_1.Injectable)()
], PropertiesService);
//# sourceMappingURL=properties.service.js.map