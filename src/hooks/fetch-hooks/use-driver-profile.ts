import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/hooks/fetch-hooks/query-keys';
import { driverApi, type PickedPhotoFile } from '@/services/api/driver.api';
import { useDriverStore } from '@/stores/driver-store';
import type {
  ChangeDriverPasswordRequest,
  UpdateDriverProfileRequest,
} from '@/types/api/driver';

export function useDriverProfile() {
  const isAuthenticated = useDriverStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: queryKeys.driverProfile,
    queryFn: () => driverApi.getProfile(),
    enabled: isAuthenticated,
  });
}

export function useUpdateDriverProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateDriverProfileRequest) => driverApi.updateProfile(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(queryKeys.driverProfile, data);
    },
  });
}

export function useUploadDriverPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: PickedPhotoFile) => driverApi.uploadPhoto(file),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.driverProfile });
    },
  });
}

export function useChangeDriverPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChangeDriverPasswordRequest) =>
      driverApi.changePassword(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.driverProfile });
    },
  });
}
