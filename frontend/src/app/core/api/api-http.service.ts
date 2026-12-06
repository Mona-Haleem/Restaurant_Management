import { HttpClient, HttpErrorResponse, HttpHeaders, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, of, throwError, type Observable } from 'rxjs';
import { ApiError, normalizeHttpError } from './api-error';
import { API_BASE_URL, type ApiScope } from './api.tokens';

export interface ApiRequestOptions<T> {
  params?: object;
  headers?: Record<string, string>;
  validate?: (data: unknown) => data is T;
}

interface ConditionalCacheEntry<T> {
  etag: string;
  body: T;
}

function isJsonContainer(value: unknown): boolean {
  return typeof value === 'object' && value !== null;
}

/**
 * Single HTTP transport seam for the application.
 * Domain API services inject this class rather than `HttpClient` directly,
 * centralizing URL encoding, dev identity headers, response validation,
 * conditional ETag polling, and error normalization.
 */
@Injectable({ providedIn: 'root' })
export class ApiHttpClient {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  private readonly etagCache = new Map<string, ConditionalCacheEntry<unknown>>();

  getRoot<T>(path: string, options?: ApiRequestOptions<T>): Observable<T> {
    const url = this.buildRootUrl(path);
    const params = this.buildParams(options?.params);
    return this.http.get<unknown>(url, { params }).pipe(
      map((data) => this.validateResponse(data, options?.validate)),
      catchError((error: unknown) => throwError(() => normalizeHttpError(error))),
    );
  }

  getConditional<T>(scope: ApiScope, path: string, options?: ApiRequestOptions<T>): Observable<T> {
    const url = this.buildTenantUrl(scope, path);
    const params = this.buildParams(options?.params);
    const cacheKey = this.buildCacheKey(scope, path, options?.params);
    const cached = this.etagCache.get(cacheKey) as ConditionalCacheEntry<T> | undefined;

    const headers = this.buildHeaders(scope, {
      ...options?.headers,
      ...(cached?.etag ? { 'If-None-Match': cached.etag } : {}),
    });

    return this.http
      .get<unknown>(url, {
        params,
        headers,
        observe: 'response',
      })
      .pipe(
        map((response) => {
          const body = this.validateResponse(response.body, options?.validate);
          const etag = response.headers.get('ETag') ?? response.headers.get('etag');
          if (etag) {
            this.etagCache.set(cacheKey, { etag, body });
          } else {
            this.etagCache.delete(cacheKey);
          }
          return body;
        }),
        catchError((error: unknown) => {
          if (error instanceof HttpErrorResponse && error.status === 304 && cached) {
            const refreshedEtag = error.headers.get('ETag') ?? error.headers.get('etag');
            if (refreshedEtag) {
              this.etagCache.set(cacheKey, { etag: refreshedEtag, body: cached.body });
            }
            return of(cached.body);
          }
          return throwError(() => normalizeHttpError(error));
        }),
      );
  }

  get<T>(scope: ApiScope, path: string, options?: ApiRequestOptions<T>): Observable<T> {
    return this.request<T>('GET', scope, path, undefined, options);
  }
  post<T>(
    scope: ApiScope,
    path: string,
    body?: unknown,
    options?: ApiRequestOptions<T>,
  ): Observable<T> {
    return this.request<T>('POST', scope, path, body, options);
  }

  patch<T>(
    scope: ApiScope,
    path: string,
    body?: unknown,
    options?: ApiRequestOptions<T>,
  ): Observable<T> {
    return this.request<T>('PATCH', scope, path, body, options);
  }

  put<T>(
    scope: ApiScope,
    path: string,
    body?: unknown,
    options?: ApiRequestOptions<T>,
  ): Observable<T> {
    return this.request<T>('PUT', scope, path, body, options);
  }

  delete<T>(scope: ApiScope, path: string, options?: ApiRequestOptions<T>): Observable<T> {
    return this.request<T>('DELETE', scope, path, undefined, options);
  }

  private request<T>(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT',
    scope: ApiScope,
    path: string,
    body: unknown,
    options: ApiRequestOptions<T> = {},
  ): Observable<T> {
    const url = this.buildTenantUrl(scope, path);
    const params = this.buildParams(options.params);
    const headers = this.buildHeaders(scope, options.headers);

    return this.http
      .request<unknown>(method, url, {
        body: body ?? null,
        params,
        headers,
      })
      .pipe(
        map((data) => this.validateResponse(data, options.validate)),
        catchError((error: unknown) => throwError(() => normalizeHttpError(error))),
      );
  }

  private validateResponse<T>(data: unknown, validate?: (value: unknown) => value is T): T {
    const isValid = validate ? validate(data) : isJsonContainer(data);
    if (!isValid) {
      throw new ApiError(
        0,
        'INVALID_RESPONSE',
        'Received an unexpected response format from the server.',
      );
    }
    return data as T;
  }

  private buildRootUrl(path: string): string {
    const base = this.baseUrl.replace(/\/+$/, '');
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${normalizedPath}`;
  }

  private buildTenantUrl(scope: ApiScope, path: string): string {
    const base = this.baseUrl.replace(/\/+$/, '');
    const slug = encodeURIComponent(scope.tenantSlug);
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}/${slug}${normalizedPath}`;
  }

  private buildParams(query?: object): HttpParams | undefined {
    if (!query) return undefined;
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        params = params.set(key, String(value));
      }
    }
    return params;
  }

  private buildHeaders(scope: ApiScope, extra?: Record<string, string>): HttpHeaders {
    let headers = new HttpHeaders();
    if (scope.branchId) {
      headers = headers.set('x-dev-branch', scope.branchId);
    }
    if (scope.actorId) {
      headers = headers.set('x-dev-user', scope.actorId);
    }
    if (extra) {
      for (const [key, value] of Object.entries(extra)) {
        headers = headers.set(key, value);
      }
    }
    return headers;
  }

  private buildCacheKey(scope: ApiScope, path: string, query?: object): string {
    const sortedParams = query
      ? Object.entries(query)
          .filter(([, value]) => value !== undefined && value !== null)
          .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      : [];
    return JSON.stringify([
      scope.tenantId,
      scope.tenantSlug,
      scope.branchId ?? null,
      scope.actorId ?? null,
      path,
      sortedParams,
    ]);
  }
}
