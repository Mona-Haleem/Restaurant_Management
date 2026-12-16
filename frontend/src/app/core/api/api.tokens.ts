import { InjectionToken, type Provider } from '@angular/core';

export interface ApiScope {
  tenantId: string;
  tenantSlug: string;
  branchId?: string | null;
  actorId?: string | null;
}

export const DEFAULT_API_BASE_URL = '/v1';

export const DEFAULT_API_SCOPE: ApiScope = {
  tenantId: 'demo',
  tenantSlug: 'nile-bites',
  branchId: null,
  actorId: null,
};

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => DEFAULT_API_BASE_URL,
});

export const API_SCOPE = new InjectionToken<ApiScope>('API_SCOPE', {
  providedIn: 'root',
  factory: () => DEFAULT_API_SCOPE,
});

export function provideApiBaseUrl(baseUrl: string): Provider {
  return {
    provide: API_BASE_URL,
    useValue: baseUrl,
  };
}

export function provideApiScope(scope: ApiScope): Provider {
  return {
    provide: API_SCOPE,
    useValue: scope,
  };
}
