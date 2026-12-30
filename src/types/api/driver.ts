export type StaffRole =
  | 'customer'
  | 'store_user'
  | 'driver'
  | 'shipping_company'
  | 'admin';

export type VehicleType = 'bicycle' | 'motorcycle';

export type DevicePlatform = 'android' | 'ios' | 'web';

export type DriverOrderStatus =
  | 'awaiting_stores'
  | 'ready_for_driver'
  | 'driver_assigned'
  | 'in_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'returning'
  | 'returned'
  | 'cancelled';

export type DriverStopStatus =
  | 'awaiting_store'
  | 'accepted'
  | 'rejected'
  | 'timed_out'
  | 'driver_arrived'
  | 'picked_up'
  | 'returning'
  | 'returned'
  | 'emergency_cancelled'
  | 'customer_cancelled';

export type StopCancelReasonCode = 'store_rejected' | 'platform' | 'customer';

export type SubstitutionPreference = 'refund' | 'substitute';

export type FailDeliveryReason =
  | 'customer_refused'
  | 'customer_no_answer'
  | 'driver_issue'
  | 'store_issue'
  | 'other';

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface HealthResponse {
  status: string;
  brand: string;
}

export interface MessageResponse {
  message: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface StaffUser {
  id: number;
  phone: string | null;
  name: string;
  role: StaffRole;
  hasDefaultPassword: boolean;
  hasAddress: boolean | null;
}

export interface StaffLoginRequest {
  phone: string;
  password: string;
  deviceLabel?: string;
}

export interface StaffLoginResponse extends TokenPair {
  user: StaffUser;
}

export interface RegisterDeviceTokenRequest {
  token: string;
  platform: DevicePlatform;
}

export interface DeactivateDeviceTokenRequest {
  token: string;
}

export interface DriverProfile {
  id: number;
  name: string;
  phone: string | null;
  hasDefaultPassword: boolean;
  vehicleType: VehicleType | null;
  isAvailable: boolean | null;
  photoUrl: string | null;
  birthDate: string | null;
  currentLat: number | null;
  currentLng: number | null;
  lastLocationAt: string | null;
  age: number | null;
}

export interface DriverProfileResponse {
  profile: DriverProfile;
}

export interface UpdateDriverProfileRequest {
  name?: string;
  birthDate?: string | null;
}

export interface UploadDriverPhotoResponse {
  photoUrl: string;
}

export interface ChangeDriverPasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface ChangeDriverPasswordResponse {
  message: string;
  requiresRelogin: boolean;
  hasDefaultPassword: boolean;
}

export interface UpdateDriverLocationRequest {
  lat: number;
  lng: number;
}

export interface UpdateDriverLocationProfile {
  id: number;
  userId: number;
  vehicleType: VehicleType;
  isAvailable: boolean;
  currentLat: number | null;
  currentLng: number | null;
  lastLocationAt: string | null;
  photoUrl: string | null;
  birthDate: string | null;
}

export interface UpdateDriverLocationResponse {
  driverProfile: UpdateDriverLocationProfile;
}

export interface AddressSnapshot {
  areaId: number;
  areaName: string;
  zoneId: number;
  zoneName: string;
  areaMatchType: 'direct' | 'nearest';
  areaDistanceMeters: number;
  label: string;
  street: string;
  building: string | null;
  floor: string | null;
  apartment: string | null;
  landmark: string | null;
  phone: string | null;
  secondaryPhone: string | null;
  lat: number;
  lng: number;
}

export interface DriverOrderCustomer {
  name: string;
  phone: string | null;
  secondaryPhone: string | null;
}

export interface PickupProgress {
  pickedUpStops: number;
  totalStops: number;
}

export interface DriverOrderStop {
  id: number;
  parentOrderId: number;
  storeId: number;
  stopCode: string;
  sequenceOrder: number;
  status: DriverStopStatus;
  customerResolutionPending: boolean;
  originalSubtotalPiasters: number;
  subtotalPiasters: number;
  commissionPiasters: number;
  driverPayStorePiasters: number;
  storeViewedAt: string | null;
  reminder1mSentAt: string | null;
  reminder3mSentAt: string | null;
  slaDeadlineAt: string | null;
  respondedAt: string | null;
  driverArrivedAt: string | null;
  isOutOfGeofence: boolean;
  arrivalDistanceMeters: number | null;
  pickedUpAt: string | null;
  returnedAt: string | null;
  cancelReason: string | null;
  cancelReasonCode: StopCancelReasonCode | null;
  replacementAttempt: number;
  createdAt: string;
  updatedAt: string;
  storeName: string;
  storeAddress: string | null;
}

export interface DriverOrderCore {
  id: number;
  orderNumber: string;
  customerId: number;
  driverId: number | null;
  driverAssignedAt: string | null;
  driverNoPickupNotifiedAt: string | null;
  deliveryZoneId: number;
  deliveryAreaId: number;
  addressSnapshot: AddressSnapshot;
  status: DriverOrderStatus;
  substitutionPreference: SubstitutionPreference;
  stopsCount: number;
  originalSubtotalPiasters: number;
  subtotalPiasters: number;
  baseDeliveryFeePiasters: number;
  extraStopsFeePiasters: number;
  appliedDebtPiasters: number;
  totalCustomerDuePiasters: number;
  totalDriverPayStoresPiasters: number;
  totalPlatformCommissionPiasters: number;
  selfCancelLockedAt: string | null;
  estimatedDeliveryAt: string | null;
  deliveredAt: string | null;
  customerConfirmedAt: string | null;
  collectionConfirmedAt: string | null;
  collectionConfirmedBy: number | null;
  cancelledAt: string | null;
  cancelReason: string | null;
  idempotencyKey: string | null;
  idempotencyPayload: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface DriverActiveOrder extends DriverOrderCore {
  pickupProgress: PickupProgress;
  customer: DriverOrderCustomer | null;
  stops: DriverOrderStop[];
}

export interface ActiveOrdersResponse {
  orders: DriverActiveOrder[];
}

export interface ArriveStopRequest {
  lat: number;
  lng: number;
}

export interface ArriveStopResponse {
  stopId: number;
  stopCode: string;
  storeName: string;
  driverPayStorePiasters: number;
  pickupCode: string;
  distanceMeters: number;
  isOutOfGeofence: boolean;
  parentOrderId: number;
  storeId: number;
}

export interface ArriveReturnStopResponse {
  stopId: number;
  stopCode: string;
  storeName: string;
  driverPayStorePiasters: number;
  returnCode: string;
  distanceMeters: number;
  isOutOfGeofence: boolean;
  parentOrderId: number;
  storeId: number;
}

export interface DeliverOrderResponse {
  order: DriverOrderCore;
}

export interface FailDeliveryRequest {
  reason: FailDeliveryReason;
  deliveryFeePaidByCustomer: boolean;
  note?: string;
}

export interface ReturningStopSummary {
  stopId: number;
  storeId: number;
  stopCode: string;
}

export interface FailDeliveryResponse {
  order: DriverOrderCore;
  returningStops: ReturningStopSummary[];
  customerAutoBanned: boolean;
  addedDebtPiasters: number;
}

export interface NotificationItem {
  id: number;
  type: string;
  body: string;
  createdAt: string;
  readAt: string | null;
}

export interface NotificationListResponse {
  notifications: NotificationItem[];
  nextCursor: number | null;
  unreadCount: number;
}

export interface NotificationResponse {
  notification: NotificationItem;
}

export interface MarkAllReadResponse {
  updated: number;
}
