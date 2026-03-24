import {
    ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus, Logger,
  } from '@nestjs/common';
  import { Request, Response } from 'express';
  
  @Catch()
  export class HttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(HttpExceptionFilter.name);
  
    catch(exception: unknown, host: ArgumentsHost): void {
      const ctx = host.switchToHttp();
      const response = ctx.getResponse<Response>();
      const request = ctx.getRequest<Request>();
  
      let status = HttpStatus.INTERNAL_SERVER_ERROR;
      let message = 'Internal server error';
      let errors: any = null;
  
      if (exception instanceof HttpException) {
        status = exception.getStatus();
        const exceptionResponse = exception.getResponse();
        if (typeof exceptionResponse === 'object') {
          const res = exceptionResponse as any;
          message = res.message || message;
          errors = Array.isArray(res.message) ? res.message : null;
          if (errors) message = 'Validation failed';
        } else {
          message = exceptionResponse as string;
        }
      } else {
        this.logger.error('Unhandled exception:', exception);
      }
  
      response.status(status).json({
        statusCode: status,
        success: false,
        message,
        errors,
        timestamp: new Date().toISOString(),
        path: request.url,
      });
    }
  }