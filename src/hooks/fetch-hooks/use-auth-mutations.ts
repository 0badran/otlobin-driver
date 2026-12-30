import { useMutation } from '@tanstack/react-query';

import { authApi } from '@/services/api/auth.api';
import type { StaffLoginRequest } from '@/types/api/driver';

export function useDriverLogin() {
  return useMutation({
    mutationFn: (payload: StaffLoginRequest) => authApi.login(payload),
  });
}

export function useDriverLogout() {
  return useMutation({
    mutationFn: () => authApi.logout(),
  });
}
