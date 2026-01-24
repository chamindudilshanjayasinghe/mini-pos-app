import { z } from "zod";
import { API_BASE_URL } from "./config";

const ErrorResponseSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional().nullable(),
  }),
});

export type ApiErrorShape = z.infer<typeof ErrorResponseSchema>["error"];

export class ApiError extends Error {
  readonly name = "ApiError";
  readonly status: number | undefined;
  readonly code: string;
  readonly details: unknown;

  constructor(args: { message: string; code?: string; status?: number; details?: unknown }) {
    super(args.message);
    this.code = args.code ?? "API_ERROR";
    this.status = args.status;
    this.details = args.details;
  }
}

function buildUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

export async function apiRequest<TData>(args: {
  path: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  schema: z.ZodType<TData>;
  signal?: AbortSignal;
}): Promise<TData> {
  const res = await fetch(buildUrl(args.path), {
    method: args.method ?? "GET",
    headers: {
      Accept: "application/json",
      ...(args.body !== undefined ? { "Content-Type": "application/json" } : null),
    },
    body: args.body !== undefined ? JSON.stringify(args.body) : undefined,
    signal: args.signal,
  });

  const text = await res.text();
  const json = text.length ? safeJsonParse(text) : null;

  if (!res.ok) {
    const parsed = ErrorResponseSchema.safeParse(json);
    if (parsed.success) {
      throw new ApiError({
        message: parsed.data.error.message,
        code: parsed.data.error.code,
        status: res.status,
        details: parsed.data.error.details,
      });
    }
    throw new ApiError({
      message: `Request failed with ${res.status}`,
      status: res.status,
      details: json,
    });
  }

  const parsed = args.schema.safeParse(json);
  if (!parsed.success) {
    throw new ApiError({
      message: "Invalid API response shape",
      code: "INVALID_RESPONSE",
      status: res.status,
      details: parsed.error.flatten(),
    });
  }

  return parsed.data;
}

export function successEnvelope<TData>(dataSchema: z.ZodType<TData>) {
  return z.object({
    success: z.literal(true),
    data: dataSchema,
    meta: z.unknown().optional().nullable(),
  });
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

