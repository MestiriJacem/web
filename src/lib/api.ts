/**
 * Central place for the API base URL.
 *
 * NEXT_PUBLIC_* variables are inlined into the browser bundle, so the client
 * can call the Nest server directly. Keep secrets out of NEXT_PUBLIC_ vars.
 *
 * Default matches Nest’s dev port (see repo root `npm run start:dev`).
 */
export function getApiBaseUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
}

/** Shape returned by GET /users and POST /users (dates are JSON strings). */
export type ApiUser = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
};

/** Shape returned by GET /course-info */
export type CourseInfo = {
  title: string;
  topics: string[];
};

/** Nest often returns { statusCode, message, error } for 4xx/5xx. */
export async function readApiError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as {
      message?: string | string[];
      error?: string;
    };
    if (Array.isArray(body.message)) return body.message.join(" · ");
    if (typeof body.message === "string") return body.message;
    if (body.error) return body.error;
  } catch {
    /* not JSON */
  }
  return `${res.status} ${res.statusText}`;
}
