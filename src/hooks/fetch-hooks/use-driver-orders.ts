import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/hooks/fetch-hooks/query-keys';
import { driverApi } from '@/services/api/driver.api';
import { useDriverStore } from '@/stores/driver-store';
import type {
  ArriveStopRequest,
  FailDeliveryRequest,
  UpdateDriverLocationRequest,
} from '@/types/api/driver';

export function useActiveOrders() {
  const isAuthenticated = useDriverStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: queryKeys.activeOrders,
    queryFn: () => driverApi.getActiveOrders(),
    enabled: isAuthenticated,
    staleTime: 10 * 1000,
    refetchInterval: (query) => {
      const orders = query.state.data?.orders;
      return Array.isArray(orders) && orders.length > 0 ? 15 * 1000 : 30 * 1000;
    },
  });
}

export function useUpdateDriverLocation() {
  return useMutation({
    mutationFn: (payload: UpdateDriverLocationRequest) =>
      driverApi.updateLocation(payload),
  });
}

export function useArriveStop() {
  const queryClient = useQueryClient();
  const setRevealedPickupOtp = useDriverStore((s) => s.setRevealedPickupOtp);

  return useMutation({
    mutationFn: ({ stopId, coords }: { stopId: number; coords: ArriveStopRequest }) =>
      driverApi.arriveStop(stopId, coords),
    onSuccess: (res) => {
      setRevealedPickupOtp(res.stopId, {
        code: res.pickupCode,
        distanceMeters: res.distanceMeters,
        isOutOfGeofence: res.isOutOfGeofence,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
    },
  });
}

export function useArriveReturnStop() {
  const queryClient = useQueryClient();
  const setRevealedReturnOtp = useDriverStore((s) => s.setRevealedReturnOtp);

  return useMutation({
    mutationFn: ({ stopId, coords }: { stopId: number; coords: ArriveStopRequest }) =>
      driverApi.arriveReturnStop(stopId, coords),
    onSuccess: (res) => {
      setRevealedReturnOtp(res.stopId, {
        code: res.returnCode,
        distanceMeters: res.distanceMeters,
        isOutOfGeofence: res.isOutOfGeofence,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
    },
  });
}

export function useDeliverOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (parentOrderId: number) => driverApi.deliverOrder(parentOrderId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}

export function useFailDelivery() {
  const queryClient = useQueryClient();
  const setFailDeliverySummary = useDriverStore((s) => s.setFailDeliverySummary);

  return useMutation({
    mutationFn: ({
      parentOrderId,
      payload,
    }: {
      parentOrderId: number;
      payload: FailDeliveryRequest;
    }) => driverApi.failDelivery(parentOrderId, payload),
    onSuccess: (res, variables) => {
      setFailDeliverySummary(variables.parentOrderId, {
        reason: variables.payload.reason,
        deliveryFeePaidByCustomer: variables.payload.deliveryFeePaidByCustomer,
        addedDebtPiasters: res.addedDebtPiasters,
        customerAutoBanned: res.customerAutoBanned,
        note: variables.payload.note,
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.activeOrders });
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
  });
}
