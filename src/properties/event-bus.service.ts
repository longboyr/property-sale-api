import { Injectable } from '@nestjs/common';

type EventHandler<T> = (payload: T) => Promise<void> | void;

@Injectable()
export class EventBusService {
  private readonly handlers: Map<string, Set<EventHandler<unknown>>> =
    new Map();

  on<T>(eventName: string, handler: EventHandler<T>): void {
    const set = this.handlers.get(eventName) ?? new Set();
    set.add(handler as EventHandler<unknown>);
    this.handlers.set(eventName, set);
  }

  off<T>(eventName: string, handler: EventHandler<T>): void {
    const set = this.handlers.get(eventName);
    if (!set) return;
    set.delete(handler as EventHandler<unknown>);
  }

  async emit<T>(eventName: string, payload: T): Promise<void> {
    const set = this.handlers.get(eventName);
    if (!set || set.size === 0) return;
    await Promise.all(
      Array.from(set).map(async (handler) => {
        await (handler as EventHandler<T>)(payload);
      }),
    );
  }
}

export const PROPERTY_CREATED = 'property.created';
export interface PropertyCreatedEventPayload {
  suburb: string;
  price: number;
}
