import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const start = Date.now();

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - start;
        const logPayload = {
          method: req.method,
          url: req.originalUrl || req.url,
          status: res.statusCode,
          durationMs,
          userAgent: req.headers['user-agent'],
          contentLength: res.getHeader('content-length') ?? 0,
        };
        if (durationMs >= 1000) {
          console.warn('request', logPayload);
        } else {
          console.info('request', logPayload);
        }
      }),
    );
  }
}
