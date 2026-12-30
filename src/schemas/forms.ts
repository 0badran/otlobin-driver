import { z } from 'zod';

import { normalizeDigits } from '@/utils/digits';

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, 'يرجى إدخال رقم الهاتف')
    .transform((v) => normalizeDigits(v).replace(/\s+/g, ''))
    .refine((v) => /^\+?\d{10,15}$/.test(v), 'يرجى إدخال رقم هاتف صحيح'),
  password: z.string().min(1, 'يرجى إدخال كلمة المرور'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'الاسم يجب أن يكون حرفين على الأقل')
    .max(120, 'الاسم طويل جدًا'),
  birthDate: z
    .string()
    .trim()
    .transform((v) => normalizeDigits(v))
    .refine(
      (v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v),
      'استخدم صيغة التاريخ YYYY-MM-DD'
    ),
});

export type ProfileUpdateFormValues = z.infer<typeof profileUpdateSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'يرجى إدخال كلمة المرور الحالية')
    .max(100, 'كلمة المرور طويلة جدًا'),
  newPassword: z
    .string()
    .min(6, 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل')
    .max(100, 'كلمة المرور طويلة جدًا'),
});

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export const failDeliverySchema = z.object({
  reason: z.enum([
    'customer_refused',
    'customer_no_answer',
    'driver_issue',
    'store_issue',
    'other',
  ]),
  deliveryFeePaidByCustomer: z.boolean(),
  note: z.string().max(500, 'الملاحظات لا تتجاوز 500 حرف').optional(),
});

export type FailDeliveryFormValues = z.infer<typeof failDeliverySchema>;
