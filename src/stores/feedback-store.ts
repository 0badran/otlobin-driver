import { create } from 'zustand';

import type { ButtonVariant } from '@/components/ui/button';

export type FeedbackTone = 'info' | 'success' | 'warning' | 'danger';

export interface DialogAction {
  label: string;
  variant?: ButtonVariant;
  onPress?: () => void | Promise<void>;
}

export interface DialogOptions {
  title: string;
  message: string;
  tone?: FeedbackTone;
  dismissible?: boolean;
  actions?: DialogAction[];
}

export interface DialogEntry extends DialogOptions {
  id: number;
}

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface ToastOptions {
  message: string;
  tone?: FeedbackTone;
  durationMs?: number;
  action?: ToastAction;
}

export interface ToastEntry extends ToastOptions {
  id: number;
}

interface FeedbackStoreState {
  dialogQueue: DialogEntry[];
  toast: ToastEntry | null;
  enqueueDialog: (options: DialogOptions) => void;
  dismissDialog: () => void;
  presentToast: (options: ToastOptions) => void;
  dismissToast: (id?: number) => void;
}

let nextFeedbackId = 1;

export const useFeedbackStore = create<FeedbackStoreState>((set) => ({
  dialogQueue: [],
  toast: null,

  enqueueDialog: (options) =>
    set((state) => ({
      dialogQueue: [
        ...state.dialogQueue,
        {
          id: nextFeedbackId++,
          tone: 'info',
          dismissible: true,
          ...options,
        },
      ],
    })),

  dismissDialog: () =>
    set((state) => ({
      dialogQueue: state.dialogQueue.slice(1),
    })),

  presentToast: (options) =>
    set({
      toast: {
        id: nextFeedbackId++,
        tone: 'info',
        durationMs: 2800,
        ...options,
      },
    }),

  dismissToast: (id) =>
    set((state) => {
      if (id !== undefined && state.toast?.id !== id) {
        return state;
      }
      return { toast: null };
    }),
}));

export function showDialog(options: DialogOptions): void {
  useFeedbackStore.getState().enqueueDialog(options);
}

export function hideDialog(): void {
  useFeedbackStore.getState().dismissDialog();
}

export function showToast(options: ToastOptions): void {
  useFeedbackStore.getState().presentToast(options);
}

export function hideToast(id?: number): void {
  useFeedbackStore.getState().dismissToast(id);
}
