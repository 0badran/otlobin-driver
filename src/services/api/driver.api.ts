import { Platform } from 'react-native';

import { apiRequest } from '@/services/api/client';
import type {
  ActiveOrdersResponse,
  ArriveReturnStopResponse,
  ArriveStopRequest,
  ArriveStopResponse,
  ChangeDriverPasswordRequest,
  ChangeDriverPasswordResponse,
  DeliverOrderResponse,
  DriverProfileResponse,
  FailDeliveryRequest,
  FailDeliveryResponse,
  UpdateDriverLocationRequest,
  UpdateDriverLocationResponse,
  UpdateDriverProfileRequest,
  UploadDriverPhotoResponse,
} from '@/types/api/driver';

export interface PickedPhotoFile {
  uri: string;
  name: string;
  mimeType: string;
  webFile?: File;
}

export const driverApi = {
  getProfile: () => apiRequest<DriverProfileResponse>('/api/v1/driver/profile'),

  updateProfile: (payload: UpdateDriverProfileRequest) =>
    apiRequest<DriverProfileResponse>('/api/v1/driver/profile', {
      method: 'PATCH',
      body: payload,
    }),

  uploadPhoto: async (file: PickedPhotoFile) => {
    const formData = new FormData();
    if (Platform.OS === 'web' && file.webFile) {
      formData.append('photo', file.webFile, file.name);
    } else if (Platform.OS === 'web') {
      const blobRes = await fetch(file.uri);
      const blob = await blobRes.blob();
      formData.append('photo', blob, file.name);
    } else {
      formData.append('photo', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType,
      } as unknown as Blob);
    }

    return apiRequest<UploadDriverPhotoResponse>('/api/v1/driver/profile/photo', {
      method: 'POST',
      body: formData,
      isFormData: true,
    });
  },

  changePassword: (payload: ChangeDriverPasswordRequest) =>
    apiRequest<ChangeDriverPasswordResponse>('/api/v1/driver/password', {
      method: 'PATCH',
      body: payload,
    }),

  updateLocation: (payload: UpdateDriverLocationRequest) =>
    apiRequest<UpdateDriverLocationResponse>('/api/v1/driver/location', {
      method: 'POST',
      body: payload,
    }),

  getActiveOrders: () =>
    apiRequest<ActiveOrdersResponse>('/api/v1/driver/orders/active'),

  arriveStop: (stopId: number, payload: ArriveStopRequest) =>
    apiRequest<ArriveStopResponse>(`/api/v1/driver/stops/${stopId}/arrive`, {
      method: 'POST',
      body: payload,
    }),

  arriveReturnStop: (stopId: number, payload: ArriveStopRequest) =>
    apiRequest<ArriveReturnStopResponse>(
      `/api/v1/driver/stops/${stopId}/arrive-return`,
      {
        method: 'POST',
        body: payload,
      }
    ),

  deliverOrder: (parentOrderId: number) =>
    apiRequest<DeliverOrderResponse>(`/api/v1/driver/orders/${parentOrderId}/deliver`, {
      method: 'POST',
    }),

  failDelivery: (parentOrderId: number, payload: FailDeliveryRequest) =>
    apiRequest<FailDeliveryResponse>(
      `/api/v1/driver/orders/${parentOrderId}/fail-delivery`,
      {
        method: 'POST',
        body: payload,
      }
    ),
};
