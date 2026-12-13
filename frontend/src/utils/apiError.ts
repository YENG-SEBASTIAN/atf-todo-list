import { isAxiosError } from 'axios';

export interface ParsedApiError {
  message: string;
  fieldErrors: Record<string, string>;
  status?: number;
}

const GENERIC_MESSAGE = 'Something went wrong. Please try again.';

function firstMessage(value: unknown): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.find((item): item is string => typeof item === 'string');
  return undefined;
}

export function parseApiError(error: unknown, fallback = GENERIC_MESSAGE): ParsedApiError {
  if (!isAxiosError(error)) return { message: fallback, fieldErrors: {} };

  if (!error.response) {
    return {
      message: 'Unable to reach the server. Check your connection and try again.',
      fieldErrors: {},
    };
  }

  const { status, data } = error.response;
  const fieldErrors: Record<string, string> = {};
  let message = '';

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
      const text = firstMessage(value);
      if (!text) continue;
      if (key === 'detail' || key === 'non_field_errors') {
        message ||= text;
      } else {
        fieldErrors[key] = text;
      }
    }
  }

  if (!message) {
    if (Object.keys(fieldErrors).length > 0) message = 'Please correct the highlighted fields.';
    else if (status === 404) message = 'We couldn’t find what you were looking for.';
    else if (status >= 500) message = 'The server ran into a problem. Please try again shortly.';
    else message = fallback;
  }

  return { message, fieldErrors, status };
}
