export type ApiResult<T> = { ok: boolean; status: number; data: T };

export async function api<T = Record<string, unknown>>(
  url: string,
  method: string = "GET",
  body?: unknown,
  retry = true,
): Promise<ApiResult<T>> {
  const response = await fetch(url, {
    method,
    credentials: "same-origin",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 401 && retry && !url.startsWith("/api/auth/")) {
    const refresh = await fetch("/api/auth/refresh", { method: "POST", credentials: "same-origin" });
    if (refresh.ok) return api<T>(url, method, body, false);
  }

  const data = (await response.json().catch(() => ({}))) as T;
  return { ok: response.ok, status: response.status, data };
}
