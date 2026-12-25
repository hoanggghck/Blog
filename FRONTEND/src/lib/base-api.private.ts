import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import toast from 'react-hot-toast';

import { HTTP_STATUS } from '@/const/httpStatus';
import { hasSession, renewAccessToken } from '@/lib/session';
import { useAuthenStore } from '@/stores/useAuthenStore';
import { navigateTo } from '@/utils/navigation';

type RetriableConfig = InternalAxiosRequestConfig & { isRetry?: boolean };

const currentBearer = () => `Bearer ${useAuthenStore.getState().accessToken}`;

/** Forgets the token and the user, so that public pages work again as a guest, and asks for a new login. */
function endSession(message?: string) {
  useAuthenStore.getState().clearUser();
  toast.error(message || 'Vui lòng đăng nhập lại');
  navigateTo('/login');
}

async function requestAccessToken() {
  // A guest. There is no session to end, so only this request fails.
  if (!hasSession() && !useAuthenStore.getState().accessToken) throw new Error('Not signed in');

  try {
    await renewAccessToken();
  } catch (error) {
    // Only a 401 ends the session. A network error or a 500 can pass.
    if (axios.isAxiosError(error) && error.response?.status === HTTP_STATUS.Unauthorized) {
      endSession(error.response.data?.message);
    }
    throw error;
  }
}

let renewal: Promise<void> | null = null;

/** Shared by all requests, so that the end of the session is told only once. */
function ensureAccessToken() {
  renewal ??= requestAccessToken().finally(() => {
    renewal = null;
  });
  return renewal;
}

export class BaseApiService {
  private static instance: BaseApiService;
  protected client: AxiosInstance;
  constructor(headers: Record<string, string> = { 'Content-Type': 'application/json' }) {
    this.client = axios.create({
      baseURL: '/api',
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
        // After a reload and in a new tab, only the cookie is there.
        if (!useAuthenStore.getState().accessToken) await ensureAccessToken();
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

        if (status === HTTP_STATUS.Unauthorized && config && !config.isRetry) {
          config.isRetry = true;
          // Not when the token was replaced or removed while this request was on its way.
          if (config.headers['Authorization'] === currentBearer()) await ensureAccessToken();
          return this.client.request(config);
        }
        if (status === HTTP_STATUS.Forbidden) {
          navigateTo("/");
        }
        return Promise.reject(error);
      },
    );
  }

  public request<T>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.client.request(config);
  }
}

const apiServicePrivate = BaseApiService.getInstance();

/** Used by the generated functions in `apis/` for routes that need a login. Browser only. */
export const privateRequest = async <T>(config: AxiosRequestConfig): Promise<T> =>
  (await apiServicePrivate.request<T>(config)).data;
