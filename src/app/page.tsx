import { UsersDemo } from "./components/users-demo";
import { getApiBaseUrl, type ApiUser, type CourseInfo } from "@/lib/api";

/**
 * Server Component (default in the App Router): runs on the server at request time.
 * We fetch the Nest API here so the first HTML already includes real data (and we
 * avoid exposing server-only secrets if we add them later).
 *
 * `cache: 'no-store'` — always get fresh lists while you demo CRUD in another tab.
 */
async function fetchJson<T>(path: string): Promise<T> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`GET ${path} failed: ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export default async function Home() {
  let courseInfo: CourseInfo;
  let users: ApiUser[];

  try {
    [courseInfo, users] = await Promise.all([
      fetchJson<CourseInfo>("/course-info"),
      fetchJson<ApiUser[]>("/users"),
    ]);
  } catch {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
          Cannot reach the Nest API
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          From the repo root, start the backend:{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
            npm run start:dev
          </code>{" "}
          (expects API at{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
            {getApiBaseUrl()}
          </code>
          ).
        </p>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Then start this app:{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">
            cd web && npm run dev
          </code>
        </p>
      </div>
    );
  }

  return <UsersDemo courseInfo={courseInfo} users={users} />;
}
