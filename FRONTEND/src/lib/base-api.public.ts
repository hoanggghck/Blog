import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from 'axios';

import { HTTP_STATUS } from '@/const/httpStatus';
import { navigateTo } from '@/utils/navigation';

export class BaseApiService {
  private static instance: BaseApiService;
  protected client: AxiosInstance;
  private isServer: boolean;
  constructor(headers: Record<string, string> = { 'Content-Type': 'application/json' }) {
    this.isServer = typeof window === "undefined";
    const baseURL = typeof window === 'undefined'
    ? (process.env.INTERNAL_API || 'http://localhost:3088')   // server-side
    : (process.env.NEXT_PUBLIC_BASE_API || 'http://localhost:3088'); // client-side
    this.client = axios.create({
      baseURL: baseURL,
      headers: {
        ...headers,
        "Origin": this.isServer ? process.env.NEXT_PUBLIC_BASE_URL : undefined,
        "Cache-Control": "no-cache",
      }
    });
    this.setupInterceptors();
  }

  public static getInstance() {
    if (!BaseApiService.instance) {
      BaseApiService.instance = new BaseApiService();
    }
    return BaseApiService.instance;
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      async (config) => {
        return config;
      },
      (error) => {
        return Promise.reject(error);
      },
    );

    this.client.interceptors.response.use(
      async (response: AxiosResponse) => {
        return response;
      },
      async (error) => {
        if (error.response?.status === HTTP_STATUS.Forbidden) {
          if (!this.isServer) {
            navigateTo("/");
          }
        }
        return Promise.reject(error);
      },
    );
  }

  public request<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.request(config);
  }
}

const apiServicePublic = BaseApiService.getInstance();

/** Used by the generated functions in `apis/` for `@Public()` routes. */
export const publicRequest = async <T>(config: AxiosRequestConfig): Promise<T> =>
  (await apiServicePublic.request<T>(config)).data;
