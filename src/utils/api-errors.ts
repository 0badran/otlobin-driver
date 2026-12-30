import type { ApiErrorBody } from '@/types/api/driver';

const ERROR_CODE_MESSAGES: Record<string, string> = {
  LOCATION_OUT_OF_SUPPORT: 'الموقع الحالي خارج نطاق التغطية الجغرافية للخدمة.',
  ACCOUNT_INACTIVE: 'تم إيقاف هذا الحساب مؤقتاً من قِبل شركة الشحن.',
  ROLE_MISMATCH: 'هذا الحساب غير مصرح له باستخدام تطبيق السائق.',
  INVALID_CREDENTIALS: 'رقم الهاتف أو كلمة المرور غير صحيحة.',
  CURRENT_PASSWORD_REQUIRED: 'يرجى إدخال كلمة المرور الحالية.',
  INVALID_PASSWORD: 'كلمة المرور الحالية غير صحيحة.',
  REFRESH_REVOKED: 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجددًا.',
  TOKEN_REVOKED: 'تم تسجيل الدخول من جهاز آخر أو تحديث حالة الحساب.',
  SESSION_INVALIDATED: 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجددًا.',
  UNAUTHORIZED: 'انتهت جلستك. يرجى تسجيل الدخول مجددًا.',
  FORBIDDEN: 'ليس لديك صلاحية لتنفيذ هذا الإجراء.',
  NOT_FOUND: 'العنصر المطلوب غير موجود.',
  RATE_LIMIT_EXCEEDED: 'تجاوزت الحد المسموح من المحاولات. يرجى الانتظار قليلاً.',
  UPLOAD_ERROR: 'تعذر رفع الصورة. تأكد من أن الحجم أقل من 5 ميجابايت.',
  INVALID_STATE: 'لا يمكن تنفيذ هذا الإجراء في حالة الطلب الحالية.',
  INTERNAL_SERVER_ERROR: 'حدث خطأ غير متوقع في الخادم. حاول مرة أخرى.',
  ROUTE_NOT_FOUND: 'الخدمة المطلوبة غير متوفرة.',
};

const ARABIC_TEXT_REGEX = /[\u0600-\u06FF]/;

function isArabicMessage(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && ARABIC_TEXT_REGEX.test(value);
}

export function getApiFieldErrors(error: unknown): Record<string, string> {
  const details =
    error instanceof ApiClientError
      ? error.details
      : error && typeof error === 'object' && 'error' in error
        ? (error as ApiErrorBody).error?.details
        : undefined;

  if (!details || typeof details !== 'object' || !('fieldErrors' in details)) {
    return {};
  }

  const rawFieldErrors = (details as { fieldErrors?: Record<string, unknown> }).fieldErrors;
  if (!rawFieldErrors || typeof rawFieldErrors !== 'object') {
    return {};
  }

  const result: Record<string, string> = {};
  for (const [field, messages] of Object.entries(rawFieldErrors)) {
    if (Array.isArray(messages) && typeof messages[0] === 'string' && messages[0].trim()) {
      result[field] = messages[0].trim();
    }
  }
  return result;
}

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(code: string, status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function getArabicErrorMessage(
  error: unknown,
  fallback = 'تعذر الاتصال بالخادم، يرجى التحقق من اتصال الإنترنت.'
): string {
  if (error instanceof ApiClientError) {
    if (error.code === 'VALIDATION_ERROR') {
      const firstFieldError = Object.values(getApiFieldErrors(error))[0];
      if (isArabicMessage(firstFieldError)) {
        return firstFieldError;
      }
    }
    if (error.code in ERROR_CODE_MESSAGES && !isArabicMessage(error.message)) {
      return ERROR_CODE_MESSAGES[error.code];
    }
    if (isArabicMessage(error.message)) {
      return error.message;
    }
    return ERROR_CODE_MESSAGES[error.code] ?? fallback;
  }
  if (error && typeof error === 'object' && 'error' in error) {
    const body = error as ApiErrorBody;
    if (isArabicMessage(body.error?.message)) {
      return body.error.message;
    }
    if (body.error?.code && ERROR_CODE_MESSAGES[body.error.code]) {
      return ERROR_CODE_MESSAGES[body.error.code];
    }
  }
  if (error instanceof Error && error.message === 'Network request failed') {
    return 'تعذر الاتصال بالإنترنت أو الخادم. تأكد من اتصالك وحاول مجددًا.';
  }
  return fallback;
}
