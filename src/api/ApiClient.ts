import { APIRequestContext, APIResponse } from '@playwright/test';
import { env } from '../config/env';

/**
 * A small wrapper around Playwright's APIRequestContext.
 * It adds the base URL and JSON handling so API tests stay short.
 */
export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  private url(path: string): string {
    return `${env.apiBaseUrl}${path}`;
  }

  get(path: string): Promise<APIResponse> {
    return this.request.get(this.url(path));
  }

  post(path: string, data: unknown): Promise<APIResponse> {
    return this.request.post(this.url(path), { data });
  }

  put(path: string, data: unknown): Promise<APIResponse> {
    return this.request.put(this.url(path), { data });
  }

  delete(path: string): Promise<APIResponse> {
    return this.request.delete(this.url(path));
  }
}

/** Shape of one post returned by the public JSONPlaceholder API. */
export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}
