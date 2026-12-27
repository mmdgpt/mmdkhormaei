export interface SafeJsonResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  isJson: boolean;
  backendUnavailable: boolean;
}

/**
 * Safely parses an API response as JSON.
 * Detects static hosts (e.g. SPA fallback returning text/html for /api/*)
 * so callers can show an accurate diagnostic message instead of crashing.
 */
export async function parseJsonResponse<T>(res: Response): Promise<SafeJsonResult<T>> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  const isJson = contentType.includes('application/json');

  if (!isJson) {
    return {
      ok: false,
      status: res.status,
      data: null,
      isJson: false,
      backendUnavailable: true,
    };
  }

  try {
    const data = (await res.json()) as T;
    return {
      ok: res.ok,
      status: res.status,
      data,
      isJson: true,
      backendUnavailable: false,
    };
  } catch {
    return {
      ok: false,
      status: res.status,
      data: null,
      isJson: false,
      backendUnavailable: true,
    };
  }
}
