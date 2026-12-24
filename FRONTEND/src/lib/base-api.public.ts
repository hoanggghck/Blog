import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
} from 'axios';

export class BaseApiService {
  private static instance: BaseApiService;
  protected client: AxiosInstance;
  constructor(headers: Record<string, string> = { 'Content-Type': 'application/json' }) {
    const isServer = typeof window === 'undefined';
    const baseURL = isServer
    ? (process.env.INTERNAL_API || 'http://localhost:3088')   // server-side
    : (process.env.NEXT_PUBLIC_BASE_API || 'http://localhost:3088'); // client-side
    this.client = axios.create({
      baseURL: baseURL,
      headers: {
        ...headers,
        "Origin": isServer ? process.env.NEXT_PUBLIC_BASE_URL : undefined,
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
