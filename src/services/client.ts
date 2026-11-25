export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '';

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/**
 * کلاینت HTTP آمادهٔ اتصال به Django REST Framework.
 * فعلاً هیچ سرویسی از آن استفاده نمی‌کند (همه Mock هستند)؛ هنگام اتصال بک‌اند،
 * بدنهٔ توابع هر سرویس با فراخوانی این تابع جایگزین می‌شود.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> | undefined) },
  });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  return (await res.json()) as T;
}

export const delay = (ms = 500): Promise<void> => new Promise((r) => setTimeout(r, ms));
