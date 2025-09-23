# Property Sale API by Adulfo

A small NestJS service demo to add and search properties for sale. It uses in-memory storage and an in-memory cache with write-time aggregation (event-driven). 

## Quick start

```bash
npm install
npm run start:dev
```

Docs available at `/docs`. Health check at `/health`.

## Architecture

- **Framework**: NestJS (Express)
- **Modules**: `AppModule`, `PropertiesModule`
- **Layers**: Controller → Service → DTOs/Types
- **Storage**: In-memory array (no DB)
- **Caching**: Global in-memory cache-manager
- **Aggregation**: Event-driven, write-time updates to `{sum,count}` per suburb
- **Logging**: Winston (JSON). Per-request interceptor logs method, URL, status, duration
- **Validation**: Global `ValidationPipe` with whitelist/transform
- **API Docs**: Swagger at `/docs`

### Request flow

1) Client request → Controller (`/properties`) → Service

2) On write (`POST /properties`):
   - Persist to in-memory list
   - Emit `property.created` event
   - Handler updates cache key `suburb:avg:<suburb>` by incrementing `{sum,count}`

3) On read (`GET /properties[?suburb]`):
   - Build set of requested suburbs (all if no filter)
   - Load `{sum,count}` from cache; compute and cache only misses
   - Classify each property price as ABOVE/BELOW/EQUAL vs suburb average

## Endpoints

- `GET /health` → basic health string
- `POST /properties` → create property
- `GET /properties?suburb=Richmond` → search; without `suburb` returns all with price position

## Configuration

- Environment variables read via `process.env` (see `src/main.ts` for logging level and port)
- Redis is NOT required; cache uses the default in-memory store

## Assumptions

- No persistence layer by design (demo). Data resets on process restart
- Event handling is in-process (single-instance). For multi-instance, use Redis or a DB for aggregates and a real message broker
- Average is arithmetic mean; equality uses a small tolerance (`epsilon = 1e-6`)
- Cache TTL for aggregates is long-lived (1 day). Writes keep it fresh
- `suburb` is a plain string; no normalization or geo-lookup is applied
