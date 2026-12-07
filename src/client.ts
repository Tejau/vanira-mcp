import type { VaniraMcpConfig } from "./config.js";

const REQUEST_TIMEOUT_MS = 30_000;

export class VaniraApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown,
  ) {
    super(message);
    this.name = "VaniraApiError";
  }
}

export class VaniraClient {
  constructor(private readonly config: VaniraMcpConfig) {}

  async request<T = unknown>(
    method: string,
    path: string,
    options: {
      query?: Record<string, string | number | boolean | undefined | null>;
      body?: unknown;
    } = {},
  ): Promise<T> {
    const url = new URL(path.startsWith("http") ? path : `${this.config.apiBase}${path}`);
    if (options.query) {
      for (const [k, v] of Object.entries(options.query)) {
        if (v === undefined || v === null || v === "") continue;
        url.searchParams.set(k, String(v));
      }
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      "X-API-Key": this.config.apiKey,
      Authorization: `Bearer ${this.config.apiKey}`,
    };
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    let res: Response;
    try {
      res = await fetch(url, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      if (name === "TimeoutError" || name === "AbortError") {
        throw new Error(`Vanira API did not answer within ${REQUEST_TIMEOUT_MS / 1000}s (${method} ${url.pathname}). Try again.`);
      }
      throw new Error(`Could not reach the Vanira API at ${this.config.apiBase}: ${err instanceof Error ? err.message : err}`);
    }

    const text = await res.text();
    let parsed: unknown = text;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = text;
      }
    } else {
      parsed = null;
    }

    if (!res.ok) {
      const detail =
        typeof parsed === "object" && parsed && "detail" in parsed
          ? (parsed as { detail: unknown }).detail
          : parsed;
      const message =
        typeof detail === "object" && detail && "message" in detail
          ? String((detail as { message: unknown }).message)
          : typeof detail === "string"
            ? detail
            : `Vanira API ${res.status} ${res.statusText}`;
      throw new VaniraApiError(message, res.status, parsed);
    }

    return parsed as T;
  }

  get<T = unknown>(path: string, query?: Record<string, string | number | boolean | undefined | null>) {
    return this.request<T>("GET", path, { query });
  }

  post<T = unknown>(path: string, body?: unknown) {
    return this.request<T>("POST", path, { body });
  }

  patch<T = unknown>(path: string, body?: unknown) {
    return this.request<T>("PATCH", path, { body });
  }

  put<T = unknown>(path: string, body?: unknown) {
    return this.request<T>("PUT", path, { body });
  }

  delete<T = unknown>(path: string, query?: Record<string, string | number | boolean | undefined | null>) {
    return this.request<T>("DELETE", path, { query });
  }
}

export function jsonResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function errorResult(err: unknown) {
  if (err instanceof VaniraApiError) {
    return {
      isError: true as const,
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            { error: err.message, status: err.status, body: err.body },
            null,
            2,
          ),
        },
      ],
    };
  }
  const message = err instanceof Error ? err.message : String(err);
  return {
    isError: true as const,
    content: [{ type: "text" as const, text: message }],
  };
}
/**
 * One page of a list the API returns whole (GET /leads, GET /campaigns), so a large account
 * doesn't flood the model's context. search matches any field's text; status matches statusKey.
 */
export function page(
  rows: unknown[] | undefined,
  opts: { limit?: number; offset?: number; search?: string; status?: string; statusKey?: string },
  key: string,
) {
  let list = Array.isArray(rows) ? rows : [];
  if (opts.status && opts.statusKey) {
    const want = opts.status.toLowerCase();
    list = list.filter((r) => String((r as Record<string, unknown>)[opts.statusKey!] ?? "").toLowerCase() === want);
  }
  if (opts.search) {
    const q = opts.search.toLowerCase();
    list = list.filter((r) => JSON.stringify(r).toLowerCase().includes(q));
  }
  const offset = opts.offset ?? 0;
  const limit = opts.limit ?? 50;
  const items = list.slice(offset, offset + limit);
  return {
    total: list.length,
    offset,
    returned: items.length,
    has_more: offset + items.length < list.length,
    [key]: items,
  };
}
