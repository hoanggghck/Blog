import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import toast from 'react-hot-toast';

import type { LoginResponseType } from '@/types/auth';
import type { ApiResponseType } from '@/types/common';

import { HTTP_STATUS } from '@/const/httpStatus';
import { getCookies, removeCookies, setCookies } from '@/lib/cookies';
import { navigateTo } from '@/utils/navigation';

type RetriableConfig = InternalAxiosRequestConfig & { isRetry?: boolean };

const baseURL = typeof window === 'undefined'
  ? (process.env.INTERNAL_API || 'http://localhost:3088')   // server-side
  : (process.env.NEXT_PUBLIC_BASE_API || 'http://localhost:3088'); // client-side

const currentBearer = () => `Bearer ${sessionStorage.getItem('accessToken')}`;

/** Forgets the tokens, so that public pages work again as a guest, and asks for a new login. */
async function endSession(message?: string) {
  sessionStorage.removeItem('accessToken');
  await removeCookies();
  toast.error(message || 'Vui lòng đăng nhập lại');
  navigateTo('/login');
}

async function requestNewTokens() {
  const { refreshToken } = await getCookies();
  if (!refreshToken && !sessionStorage.getItem('accessToken')) throw new Error('Not signed in');

  try {
    const { data } = await axios.get<ApiResponseType<LoginResponseType, unknown>>(`${baseURL}/refresh`, {
      headers: { refreshToken, 'Cache-Control': 'no-cache' },
    });
    sessionStorage.setItem('accessToken', data.result.accessToken);
    await setCookies(data.result.refreshToken);
  } catch (error) {
    // Only a 401 ends the session. A network error or a 500 can pass, so the tokens stay.
    if (axios.isAxiosError(error) && error.response?.status === HTTP_STATUS.Unauthorized) {
      await endSession('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
    }
    throw error;
  }
}

let renewal: Promise<void> | null = null;

/** Shared by all requests: the backend ends a session whose refresh token arrives twice. */
function renewTokens() {
  renewal ??= requestNewTokens().finally(() => {
    renewal = null;
  });
  return renewal;
}

export class BaseApiService {
  private static instance: BaseApiService;
  protected client: AxiosInstance;
  constructor(headers: Record<string, string> = { 'Content-Type': 'application/json' }) {
    this.client = axios.create({
      baseURL,
      headers: {
        ...headers,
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
        // A new tab shares the cookie but has no access token yet.
        if (!sessionStorage.getItem('accessToken')) {
          try {
            await renewTokens();
          } catch {
            return Promise.reject({
              code: 'NO_AUTH_TOKEN',
              message: 'Missing access token',
              config,
            });
          }
        }
        config.headers['Authorization'] = currentBearer();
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
        const status = error.response?.status;
        const config: RetriableConfig | undefined = error.config;
        // False when the token was replaced or removed while this request was on its way.
        const usedCurrentToken = config?.headers['Authorization'] === currentBearer();

        if (status === HTTP_STATUS.TokenExpred && config && !config.isRetry) {
          config.isRetry = true;
          if (usedCurrentToken) await renewTokens();
          return this.client.request(config);
        }
        if (status === HTTP_STATUS.Unauthorized && usedCurrentToken) {
          await endSession(error.response.data?.message);
        }
        if (status === HTTP_STATUS.Forbidden) {
          navigateTo("/");
        }
        return Promise.reject(error);
      },
    );
  }
  public async get<T, D = unknown>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<ApiResponseType<T, D>>> {
    return this.client.get(url, config);
  }

  public async post<T, D, E = unknown>(
    url: string,
    data?: T,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<ApiResponseType<D, E>>> {
    return this.client.post(url, data, config);
  }

  public async put<T, D, E = unknown>(
    url: string,
    data?: T,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<ApiResponseType<D, E>>> {
    return this.client.put(url, data, config);
  }

  public async delete<T, E = unknown>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<AxiosResponse<ApiResponseType<T, E>>> {
    return this.client.delete(url, config);
  }
}

export const apiServicePrivate = BaseApiService.getInstance();
export const apiServicePrivateUploadFile = new BaseApiService({
  'Content-Type': 'multipart/form-data'
});
