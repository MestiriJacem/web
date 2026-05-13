"use client";

/**
 * Client Component: runs in the browser, so we can use onClick, useState, and
 * fetch() after user actions. Server Components cannot attach event handlers.
 *
 * After POST/DELETE we call router.refresh() so the Server Component parent
 * re-fetches users and passes fresh props (no manual client cache to keep in sync).
 */

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  getApiBaseUrl,
  readApiError,
  type ApiUser,
  type CourseInfo,
} from "@/lib/api";

type Props = {
  courseInfo: CourseInfo;
  users: ApiUser[];
};

export function UsersDemo({ courseInfo, users }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const base = getApiBaseUrl();

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await fetch(`${base}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name }),
      });
      if (!res.ok) {
        setError(await readApiError(res));
        return;
      }
      setEmail("");
      setName("");
      router.refresh();
    });
  }

  async function deleteUser(id: string) {
    setError(null);
    startTransition(async () => {
      const res = await fetch(`${base}/users/${id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) {
        setError(await readApiError(res));
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-12">
      <header className="space-y-2 border-b border-zinc-200 pb-8 dark:border-zinc-800">
        <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          Next.js → Nest API demo
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">{courseInfo.title}</h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          UI on{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            localhost:3001
          </code>
          , API on{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
            {base}
          </code>
        </p>
        <ul className="mt-4 list-inside list-disc text-sm text-zinc-700 dark:text-zinc-300">
          {courseInfo.topics.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </header>

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Create user (POST /users)</h2>
        <form
          onSubmit={createUser}
          className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
        >
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Email</span>
            <input
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@school.edu"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">Name</span>
            <input
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-zinc-900 dark:border-zinc-600 dark:bg-zinc-950 dark:text-zinc-100"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              placeholder="Ada Lovelace"
            />
          </label>
          <button
            type="submit"
            disabled={pending}
            className="mt-1 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {pending ? "Saving…" : "Create user"}
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-medium">Users (GET /users)</h2>
        {users.length === 0 ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No users yet — add one above. Data is in-memory on the API and resets when
            Nest restarts.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3 dark:bg-zinc-950"
              >
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{u.name}</p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{u.email}</p>
                  <p className="mt-1 font-mono text-xs text-zinc-500">{u.id}</p>
                </div>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => void deleteUser(u.id)}
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/50"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {error && (
        <p
          className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
