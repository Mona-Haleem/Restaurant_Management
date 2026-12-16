// Test support. Copy to the matching frontend/src/testing/phase1 path.
import { TestBed } from '@angular/core/testing';
import { HttpTestingController } from '@angular/common/http/testing';
import { firstValueFrom, Observable } from 'rxjs';
import { expect } from 'vitest';
import { SCOPE } from './fixtures';

export interface HttpContractCase<T> {
  name: string;
  invoke: (api: T) => Observable<unknown>;
  method: string;
  path: string;
  body?: unknown;
  response: object;
  params?: Record<string, string>;
  guest?: boolean;
}

export async function checkHttpContract<T>(api: T, entry: HttpContractCase<T>) {
  const result = firstValueFrom(entry.invoke(api));
  const request = TestBed.inject(HttpTestingController).expectOne(
    (candidate) => new URL(candidate.urlWithParams, 'http://localhost').pathname === entry.path,
  );
  expect(request.request.method).toBe(entry.method);
  expect(request.request.body).toEqual(entry.body ?? null);
  expect(request.request.headers.get('x-dev-branch')).toBe(SCOPE.branchId);
  expect(request.request.headers.get('x-dev-user')).toBe(entry.guest ? null : SCOPE.actorId);
  const query = new URL(request.request.urlWithParams, 'http://localhost').searchParams;
  for (const [key, value] of Object.entries(entry.params ?? {})) expect(query.get(key)).toBe(value);
  expect([...query.keys()].sort()).toEqual(Object.keys(entry.params ?? {}).sort());
  request.flush(entry.response);
  expect(await result).toEqual(entry.response);
}
