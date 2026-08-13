import axios, { AxiosInstance, AxiosRequestConfig, create } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://192.168.1.21:3000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = create({
      baseURL: BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para agregar token
    this.client.interceptors.request.use(
      async (config) => {
        const token = await AsyncStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Interceptor para tener un manejador de errores
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expirado, intentar refrescarlo
          const refreshed = await this.refreshToken();
          if (refreshed) {
            return this.client(error.config);
          }
          // navigation.navigate('Login');
        }
        return Promise.reject(error);
      }
    );
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (!refreshToken) return false;

      const response = await axios.post(`${BASE_URL}/auth/refresh`, {
        refreshToken,
      });

      await AsyncStorage.setItem('access_token', response.data.tokens.accessToken);
      return true;
    } catch {
      await AsyncStorage.multiRemove(['access_token', 'refresh_token']);
      return false;
    }
  }

  // Métodos HTTP
  get<T>(url: string, config?: AxiosRequestConfig) {
    return this.client.get<T>(url, config);
  }

  post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.client.post<T>(url, data, config);
  }

  put<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.client.put<T>(url, data, config);
  }

  delete<T>(url: string, config?: AxiosRequestConfig) {
    return this.client.delete<T>(url, config);
  }

  // cargar imágenes
  async uploadImage(uri: string, folder: string = 'books') {
    const formData = new FormData();
    // If running in a browser (Expo web), fetch the file as blob and append a File
    const isWeb = typeof window !== 'undefined' && (window as any).document;
    let filename = uri.split('/').pop() || 'image.jpg';

    if (isWeb) {
      try {
        const response = await fetch(uri);
        const blob = await response.blob();
        // try to infer extension/type
        const type = blob.type || 'image/jpeg';
        const ext = type.split('/')[1] || 'jpg';
        if (!filename.includes('.')) filename = `upload.${ext}`;
        const file = new File([blob], filename, { type });
        formData.append('image', file as any);
      } catch (err) {
        // fallback to sending uri object (native)
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : 'image/jpeg';
        formData.append('image', { uri, name: filename, type } as any);
      }
    } else {
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      formData.append('image', { uri, name: filename, type } as any);
    }

    formData.append('folder', folder);

    // Let axios set the Content-Type with proper boundary
    return this.post<{ url: string }>('/upload', formData);
  }
}

export const api = new ApiClient();
