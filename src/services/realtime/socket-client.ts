import { io, type Socket } from 'socket.io-client';

import { API_BASE_URL, refreshAccessToken } from '@/services/api/client';
import { tokenStorage } from '@/utils/token-storage';

let socketInstance: Socket | null = null;
let isRefreshingForSocket = false;

export type SocketConnectionState = 'disconnected' | 'connecting' | 'connected';

export function getDriverSocket(): Socket | null {
  return socketInstance;
}

export async function connectDriverSocket(options: {
  onStateChange: (state: SocketConnectionState) => void;
  onAuthFatal: () => void;
}): Promise<Socket | null> {
  const { accessToken } = await tokenStorage.getTokens();
  if (!accessToken) {
    options.onStateChange('disconnected');
    return null;
  }

  if (socketInstance) {
    socketInstance.auth = { token: accessToken };
    if (!socketInstance.connected) {
      options.onStateChange('connecting');
      socketInstance.connect();
    }
    return socketInstance;
  }

  options.onStateChange('connecting');

  const socket = io(API_BASE_URL, {
    auth: { token: accessToken },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1500,
    reconnectionDelayMax: 15000,
  });

  socket.on('connect', () => {
    options.onStateChange('connected');
  });

  socket.on('disconnect', () => {
    options.onStateChange('disconnected');
  });

  socket.on('connect_error', async (err) => {
    options.onStateChange('disconnected');
    const code = String(err?.message ?? '').toUpperCase();

    if (code.includes('FORBIDDEN') || code.includes('ACCOUNT_INACTIVE')) {
      disconnectDriverSocket();
      options.onAuthFatal();
      return;
    }

    if (code.includes('UNAUTHORIZED') && !isRefreshingForSocket) {
      isRefreshingForSocket = true;
      try {
        const refreshed = await refreshAccessToken();
        if (refreshed?.accessToken) {
          socket.auth = { token: refreshed.accessToken };
          socket.connect();
        } else {
          disconnectDriverSocket();
          options.onAuthFatal();
        }
      } finally {
        isRefreshingForSocket = false;
      }
    }
  });

  socketInstance = socket;
  return socket;
}

export function subscribeToOrderRoom(parentOrderId: number): void {
  if (!socketInstance?.connected) return;
  if (!Number.isInteger(parentOrderId) || parentOrderId <= 0) return;
  socketInstance.emit('order:subscribe', parentOrderId);
}

export function disconnectDriverSocket(): void {
  if (socketInstance) {
    socketInstance.removeAllListeners();
    socketInstance.disconnect();
    socketInstance = null;
  }
}
