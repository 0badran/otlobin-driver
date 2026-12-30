export interface DriverOrderAssignedPayload {
  parentOrderId?: number;
  orderId?: number;
  orderNumber?: string;
  stopId?: number;
  stopCode?: string;
}

export interface DriverOrderCancelledPayload {
  parentOrderId?: number;
  orderId?: number;
  orderNumber?: string;
  reason?: string;
}

export interface DriverStopEventPayload {
  parentOrderId?: number;
  stopId?: number;
  stopCode?: string;
}

export interface DriverNotificationPayload {
  id?: number;
  type?: string;
  body?: string;
}
