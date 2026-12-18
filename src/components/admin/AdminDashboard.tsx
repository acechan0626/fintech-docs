"use client";

import type { Category, LessonSummary } from "@/types/docs";
import {
  AlertTriangle,
  ArrowLeft,
  Edit3,
  ExternalLink,
  FolderPlus,
  Landmark,
  LogOut,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface AdminDashboardProps {
  initialCategories: Category[];
  initialLessons: LessonSummary[];
  canWrite: boolean;
}

export function AdminDashboard({
  initialCategories,
  initialLessons,
  canWrite,
}: AdminDashboardProps) {
  const router = useRouter();
  const [categories, setCategories] = useState(initialCategories);
  const [lessons, setLessons] = useState(initialLessons);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // New Category form state
  const [catTitle, setCatTitle] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catOrder, setCatOrder] = useState(categories.length + 1);
  const [creatingCat, setCreatingCat] = useState(false);

  // New Lesson form state
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonSlug, setLessonSlug] = useState("");
  const [lessonCatId, setLessonCatId] = useState(categories[0]?.id ?? "");
  const [creatingLesson, setCreatingLesson] = useState(false);

  const showMsg = (type: "ok" | "err", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4500);
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCat(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: catTitle,
          slug: catSlug,
          description: catDesc,
          sort_order: Number(catOrder),
        }),
      });
      const data = (await res.json()) as { category?: Category; error?: string };
      if (!res.ok || !data.category) {
        showMsg("err", data.error || "新增分類失敗");
        return;
      }
      const next = [...categories, data.category].sort(
        (a, b) => a.sort_order - b.sort_order
      );
      setCategories(next);
      if (!lessonCatId) setLessonCatId(data.category.id);
      setCatTitle("");
      setCatSlug("");
      setCatDesc("");
      setCatOrder(next.length + 1);
      showMsg("ok", `已新增分類「${data.category.title}」`);
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (cat: Category) => {
    if (
      !confirm(
        `確定要刪除分類「${cat.title}」嗎？此分類底下的所有講義也會一併刪除！`
      )
    ) {
      return;
    }
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      showMsg("err", data.error || "刪除分類失敗");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== cat.id));
    setLessons((prev) => prev.filter((l) => l.category_id !== cat.id));
    showMsg("ok", `已刪除分類「${cat.title}」`);
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lessonCatId) {
      showMsg("err", "請先建立至少一個分類");
      return;
    }
    setCreatingLesson(true);
    try {
      const res = await fetch("/api/admin/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category_id: lessonCatId,
          title: lessonTitle,
          slug: lessonSlug,
          status: "draft",
          sort_order: lessons.length + 1,
        }),
      });
      const data = (await res.json()) as {
        lesson?: LessonSummary;
        error?: string;
      };
      if (!res.ok || !data.lesson) {
        showMsg("err", data.error || "建立講義失敗");
        return;
      }
      router.push(`/admin/lessons/${data.lesson.id}`);
    } finally {
      setCreatingLesson(false);
    }
  };

  const handleToggleStatus = async (lesson: LessonSummary) => {
    const nextStatus = lesson.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/lessons/${lesson.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      showMsg("err", data.error || "更新狀態失敗");
      return;
    }
    setLessons((prev) =>
      prev.map((l) => (l.id === lesson.id ? { ...l, status: nextStatus } : l))
    );
    showMsg(
      "ok",
      `「${lesson.title}」已切換為${nextStatus === "published" ? "已發布" : "草稿"}`
    );
  };

  const handleDeleteLesson = async (lesson: LessonSummary) => {
    if (!confirm(`確定要刪除講義「${lesson.title}」嗎？`)) return;
    const res = await fetch(`/api/admin/lessons/${lesson.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      showMsg("err", data.error || "刪除講義失敗");
      return;
    }
    setLessons((prev) => prev.filter((l) => l.id !== lesson.id));
    showMsg("ok", `已刪除講義「${lesson.title}」`);
  };

  const categoryMap = new Map(categories.map((c) => [c.id, c.title]));

  const filteredLessons = lessons.filter((l) => {
    if (filterCategory !== "all" && l.category_id !== filterCategory) return false;
    if (filterStatus !== "all" && l.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Landmark className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-900 dark:text-white">
                FinTech 學院｜CMS 後台管理
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                分類管理 · 講義編輯 · 題庫維護
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              前台網站
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-rose-950/40"
            >
              <LogOut className="h-3.5 w-3.5" />
              登出
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {!canWrite && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div>
              <p className="font-semibold">
                尚未設定 SUPABASE_SERVICE_ROLE_KEY（目前僅供檢視已發布資料）
              </p>
              <p className="mt-1 text-xs leading-relaxed opacity-90">
                請至 Supabase Dashboard → <strong>Project Settings → API</strong>{" "}
                複製 <code>service_role</code>（或 Secret）金鑰，貼入{" "}
                <code>.env.local</code> 的 <code>SUPABASE_SERVICE_ROLE_KEY</code>{" "}
                並重啟伺服器，即可啟用後台新增/編輯/草稿讀取與圖片上傳功能。
              </p>
            </div>
          </div>
        )}

        {message && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              message.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Categories Management */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              分類管理（{categories.length}）
            </h2>

            <ul className="mt-4 space-y-2">
              {categories.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 px-3 py-2.5 dark:border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {cat.sort_order}. {cat.title}
                    </p>
                    <p className="truncate font-mono text-[11px] text-slate-400">
                      /{cat.slug}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    title="刪除分類"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <form
              onSubmit={handleCreateCategory}
              className="mt-6 space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <FolderPlus className="h-3.5 w-3.5 text-emerald-600" />
                新增分類
              </p>
              <input
                type="text"
                required
                placeholder="分類名稱（如：AI 與風險控管）"
                value={catTitle}
                onChange={(e) => setCatTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="slug（英文）"
                  value={catSlug}
                  onChange={(e) => setCatSlug(e.target.value)}
                  className="col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="number"
                  value={catOrder}
                  onChange={(e) => setCatOrder(Number(e.target.value))}
                  placeholder="排序"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                />
              </div>
              <input
                type="text"
                placeholder="簡短說明（選填）"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
              <button
                type="submit"
                disabled={creatingCat}
                className="w-full rounded-lg bg-slate-900 py-2 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              >
                {creatingCat ? "建立中..." : "新增分類"}
              </button>
            </form>
          </section>

          {/* Lessons Management */}
          <section className="space-y-6 lg:col-span-2">
            {/* Quick create lesson */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                <Plus className="h-4 w-4 text-emerald-600" />
                快速建立新講義
              </h2>
              <form
                onSubmit={handleCreateLesson}
                className="mt-4 grid gap-3 sm:grid-cols-3"
              >
                <input
                  type="text"
                  required
                  placeholder="講義標題（如：信用評分模型實作）"
                  value={lessonTitle}
                  onChange={(e) => setLessonTitle(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  required
                  placeholder="網址 slug（如 credit-scoring）"
                  value={lessonSlug}
                  onChange={(e) => setLessonSlug(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                />
                <select
                  value={lessonCatId}
                  onChange={(e) => setLessonCatId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={creatingLesson}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {creatingLesson ? "建立中..." : "建立並進入 Markdown 編輯器"}
                  </button>
                </div>
              </form>
            </div>

            {/* Lessons Table */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  講義列表（{filteredLessons.length}）
                </h2>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="all">全部分類</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="all">全部狀態</option>
                    <option value="published">已發布</option>
                    <option value="draft">草稿</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5">
                {filteredLessons.length === 0 ? (
                  <p className="py-8 text-center text-sm text-slate-400">
                    目前沒有符合條件的講義
                  </p>
                ) : (
                  filteredLessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-4 py-3 transition hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/admin/lessons/${lesson.id}`}
                            className="truncate text-sm font-semibold text-slate-900 hover:text-emerald-600 dark:text-white dark:hover:text-emerald-400"
                          >
                            {lesson.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(lesson)}
                            title="點擊切換草稿/發布狀態"
                            className={`rounded-full px-2 py-0.5 text-[11px] font-medium transition ${
                              lesson.status === "published"
                                ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-950 dark:text-emerald-300"
                                : "bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-950 dark:text-amber-300"
                            }`}
                          >
                            {lesson.status === "published" ? "已發布" : "草稿"}
                          </button>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {categoryMap.get(lesson.category_id) ?? "未分類"} ·{" "}
                          <span className="font-mono">/docs/{lesson.slug}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5">
                        {lesson.status === "published" && (
                          <Link
                            href={`/docs/${lesson.slug}`}
                            target="_blank"
                            title="在前台檢視"
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:hover:bg-slate-800"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <Link
                          href={`/admin/lessons/${lesson.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          編輯
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteLesson(lesson)}
                          title="刪除講義"
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
