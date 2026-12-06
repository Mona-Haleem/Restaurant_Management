import { HttpErrorResponse } from '@angular/common/http';

export interface ApiErrorBody {
  code: string;
  message: string;
  details: Record<string, unknown>;
}

/**
 * Normalized API error thrown by the API transport layer for HTTP errors,
 * network failures, and invalid response shapes.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, unknown>;

  constructor(
    status: number,
    code: string,
    message: string,
    details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  get isNetworkError(): boolean {
    return this.status === 0 && this.code === 'NETWORK_ERROR';
  }
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function extractApiErrorBody(payload: unknown): ApiErrorBody | null {
  if (!isPlainRecord(payload)) return null;
  const code = payload['code'];
  const message = payload['message'];
  const details = payload['details'];
  if (typeof code !== 'string' || typeof message !== 'string') return null;
  return {
    code,
    message,
    details: isPlainRecord(details) ? details : {},
  };
}

export function normalizeHttpError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return new ApiError(
        0,
        'NETWORK_ERROR',
        'Unable to reach the server. Please check your network connection.',
      );
    }

    const body = extractApiErrorBody(error.error);
    if (body) {
      return new ApiError(error.status, body.code, body.message, body.details);
    }

    return new ApiError(
      error.status,
      `HTTP_${error.status}`,
      error.message || `Request failed with status ${error.status}.`,
    );
  }

  if (error instanceof Error) {
    return new ApiError(0, 'UNKNOWN_ERROR', error.message);
  }

  return new ApiError(0, 'UNKNOWN_ERROR', 'An unexpected error occurred.');
}
