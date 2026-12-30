import { apiRequest } from '@/services/api/client';
import type {
  DeactivateDeviceTokenRequest,
  HealthResponse,
  MessageResponse,
  RegisterDeviceTokenRequest,
  StaffLoginRequest,
  StaffLoginResponse,
} from '@/types/api/driver';

export const authApi = {
  health: () => apiRequest<HealthResponse>('/health', { auth: false }),

  login: (payload: StaffLoginRequest) =>
    apiRequest<StaffLoginResponse>('/api/v1/auth/staff/login', {
      method: 'POST',
      body: payload,
      auth: false,
    }),

  logout: () =>
    apiRequest<MessageResponse>('/api/v1/auth/logout', {
      method: 'POST',
    }),

  registerDeviceToken: (payload: RegisterDeviceTokenRequest) =>
    apiRequest<MessageResponse>('/api/v1/auth/device-tokens', {
      method: 'POST',
      body: payload,
    }),

  deactivateDeviceToken: (payload: DeactivateDeviceTokenRequest) =>
    apiRequest<MessageResponse>('/api/v1/auth/device-tokens', {
      method: 'DELETE',
      body: payload,
    }),
};
