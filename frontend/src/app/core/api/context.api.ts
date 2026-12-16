import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { ApiHttpClient } from './api-http.service';
import type { ApiScope } from './api.tokens';
import type { DatabaseHealthResponse, HealthResponse, RequestContextResponse } from './api.types';

@Injectable({ providedIn: 'root' })
export class ContextApi {
  private readonly http = inject(ApiHttpClient);

  health(): Observable<HealthResponse> {
    return this.http.getRoot<HealthResponse>('/health');
  }

  databaseHealth(): Observable<DatabaseHealthResponse> {
    return this.http.getRoot<DatabaseHealthResponse>('/health/db');
  }

  context(scope: ApiScope): Observable<RequestContextResponse> {
    return this.http.get<RequestContextResponse>(scope, '/context');
  }
}
