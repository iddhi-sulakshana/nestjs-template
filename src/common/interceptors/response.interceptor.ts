import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StandardResponse<T> {
  status: number;
  message: string;
  data: T;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, StandardResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<StandardResponse<T>> {
    return next.handle().pipe(
      map((data) => {
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode;

        // If the controller already returns a formatted response, pass through
        if (data && typeof data === 'object' && 'status' in data && 'message' in data) {
          // Set custom headers if provided
          if (data.headers && Array.isArray(data.headers)) {
            for (const header of data.headers) {
              response.setHeader(header.name, header.value);
            }
            response.setHeader(
              'Access-Control-Expose-Headers',
              data.headers.map((h: any) => h.name).join(', '),
            );

            const { headers: _headers, ...rest } = data;
            return rest;
          }

          return data;
        }

        // Wrap raw data in standard format
        return {
          status: statusCode,
          message: 'Success',
          data,
        };
      }),
    );
  }
}
