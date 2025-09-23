import { Module } from '@nestjs/common';
import { PropertiesController } from '../properties.controller';
import { PropertiesService } from '../properties.service';
import { EventBusService } from './event-bus.service';
import { PropertyAggregateHandler } from './property-aggregate.handler';

@Module({
  controllers: [PropertiesController],
  providers: [PropertiesService, EventBusService, PropertyAggregateHandler],
  exports: [PropertiesService],
})
export class PropertiesModule {}
