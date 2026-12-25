import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from 'axios';

import { BACKEND_URL } from '@/lib/backend-url';

export class BaseApiService {
  private static instance: BaseApiService;
  protected client: AxiosInstance;
  constructor(headers: Record<string, string> = { 'Content-Type': 'application/json' }) {
    this.client = axios.create({
      baseURL: typeof window === 'undefined' ? BACKEND_URL : '/api',
      headers: {
        ...headers,
        "Cache-Control": "no-cache",
      }
    });
  }

  public static getInstance() {
    if (!BaseApiService.instance) {
      BaseApiService.instance = new BaseApiService();
    }
    return BaseApiService.instance;
  }

  public request<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.request(config);
  }
}

const apiServicePublic = BaseApiService.getInstance();

/** Used by the generated functions in `apis/` for `@Public()` routes. */
export const publicRequest = async <T>(config: AxiosRequestConfig): Promise<T> =>
  (await apiServicePublic.request<T>(config)).data;
