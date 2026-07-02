"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3004";

export type EntryInput = {
  workDate: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
};

export type Entry = EntryInput & {
  id: number;
  durationMinutes: number;
};

type ActionResult = { ok: true } | { ok: false; error: string };

// 認証Cookieをbackendに転送してfetchする。未ログインならログイン画面へ。
async function authorizedFetch(path: string, init: RequestInit): Promise<Response> {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) {
    redirect("/login");
  }

  return fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      cookie: `access_token=${token}`,
      ...init.headers,
    },
  });
}

export async function createEntry(input: EntryInput): Promise<ActionResult> {
  try {
    const res = await authorizedFetch("/entries", {
      method: "POST",
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { ok: false, error: data?.error ?? "記録の作成に失敗しました" };
    }

    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "サーバーに接続できませんでした" };
  }
}

export async function updateEntry(
  id: number,
  input: EntryInput,
): Promise<ActionResult> {
  try {
    const res = await authorizedFetch(`/entries/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { ok: false, error: data?.error ?? "記録の更新に失敗しました" };
    }

    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "サーバーに接続できませんでした" };
  }
}

export async function deleteEntry(id: number): Promise<ActionResult> {
  try {
    const res = await authorizedFetch(`/entries/${id}`, { method: "DELETE" });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return { ok: false, error: data?.error ?? "記録の削除に失敗しました" };
    }

    revalidatePath("/");
    return { ok: true };
  } catch {
    return { ok: false, error: "サーバーに接続できませんでした" };
  }
}
