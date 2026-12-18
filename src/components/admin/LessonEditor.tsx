"use client";

import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import type { Category, Lesson, LessonStatus, Quiz } from "@/types/docs";
import {
  AlertTriangle,
  ArrowLeft,
  Code,
  ExternalLink,
  Heading2,
  ImagePlus,
  Plus,
  Save,
  Table,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

interface LessonEditorProps {
  lesson: Lesson;
  initialQuizzes: Quiz[];
  categories: Category[];
  canWrite: boolean;
}

interface EditableQuiz {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export function LessonEditor({
  lesson,
  initialQuizzes,
  categories,
  canWrite,
}: LessonEditorProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(lesson.title);
  const [slug, setSlug] = useState(lesson.slug);
  const [categoryId, setCategoryId] = useState(lesson.category_id);
  const [status, setStatus] = useState<LessonStatus>(lesson.status);
  const [sortOrder, setSortOrder] = useState(lesson.sort_order);
  const [summary, setSummary] = useState(lesson.summary);
  const [contentMd, setContentMd] = useState(lesson.content_md);

  const [quizzes, setQuizzes] = useState<EditableQuiz[]>(
    initialQuizzes.map((q) => ({
      question: q.question,
      options: q.options.length >= 2 ? q.options : ["選項 A", "選項 B", "選項 C", "選項 D"],
      correct_index: q.correct_index,
      explanation: q.explanation,
    }))
  );

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const notify = (type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const insertAtCursor = (snippet: string) => {
    const el = textareaRef.current;
    if (!el) {
      setContentMd((prev) => `${prev}\n${snippet}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const next =
      contentMd.slice(0, start) + snippet + contentMd.slice(end);
    setContentMd(next);
    setTimeout(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    }, 0);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        notify("err", data.error || "圖片上傳失敗");
        return;
      }
      insertAtCursor(`\n![${file.name}](${data.url})\n`);
      notify("ok", "圖片已上傳至 Supabase Storage 並插入講義");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const [lessonRes, quizRes] = await Promise.all([
        fetch(`/api/admin/lessons/${lesson.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            slug,
            category_id: categoryId,
            status,
            sort_order: Number(sortOrder),
            summary,
            content_md: contentMd,
          }),
        }),
        fetch(`/api/admin/lessons/${lesson.id}/quizzes`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ quizzes }),
        }),
      ]);

      const lessonJson = (await lessonRes.json()) as { error?: string };
      if (!lessonRes.ok) {
        notify("err", lessonJson.error || "儲存講義失敗");
        return;
      }

      const quizJson = (await quizRes.json()) as { error?: string };
      if (!quizRes.ok) {
        notify("err", quizJson.error || "儲存題庫失敗");
        return;
      }

      notify("ok", "講義與隨堂測驗已儲存成功！");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const addQuiz = () => {
    setQuizzes((prev) => [
      ...prev,
      {
        question: "",
        options: ["", "", "", ""],
        correct_index: 0,
        explanation: "",
      },
    ]);
  };

  const updateQuiz = (index: number, patch: Partial<EditableQuiz>) => {
    setQuizzes((prev) =>
      prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
    );
  };

  const updateQuizOption = (qIdx: number, optIdx: number, value: string) => {
    setQuizzes((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[optIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const removeQuiz = (index: number) => {
    setQuizzes((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Sticky Editor Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-[92rem] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回列表
            </Link>
            <span className="hidden truncate text-sm font-semibold text-slate-900 dark:text-white sm:inline">
              編輯講義：{title || "未命名"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {status === "published" && (
              <Link
                href={`/docs/${slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                前台預覽
              </Link>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-500 disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "儲存中..." : "儲存講義與題庫"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[92rem] space-y-6 px-4 py-6 sm:px-6">
        {!canWrite && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              尚未設定 <code>SUPABASE_SERVICE_ROLE_KEY</code>，目前無法寫入資料庫或上傳圖片。
            </span>
          </div>
        )}

        {toast && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              toast.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                : "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Metadata Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
            <div className="lg:col-span-2">
              <label className="mb-1 block text-xs font-medium text-slate-500">
                講義標題
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                網址代碼（slug）
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                所屬分類
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                發布狀態
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LessonStatus)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="draft">草稿（前台隱藏）</option>
                <option value="published">已發布（公開閱讀）</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">
                排序權重
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>

            <div className="md:col-span-2 lg:col-span-6">
              <label className="mb-1 block text-xs font-medium text-slate-500">
                講義摘要（顯示於標題下方與搜尋結果）
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
              />
            </div>
          </div>
        </section>

        {/* Split-screen Markdown Editor */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => insertAtCursor("\n## 章節標題\n\n")}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Heading2 className="h-3.5 w-3.5" />
                標題
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor("\n```python\n# 範例程式碼\nprint('FinTech')\n```\n")
                }
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Code className="h-3.5 w-3.5" />
                程式碼
              </button>
              <button
                type="button"
                onClick={() =>
                  insertAtCursor(
                    "\n| 指標 | 說明 |\n| :--- | :--- |\n| Sharpe Ratio | 風險調整後報酬 |\n"
                  )
                }
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <Table className="h-3.5 w-3.5" />
                表格
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                {uploading ? "上傳中..." : "上傳圖片（Supabase Storage）"}
              </button>
            </div>
            <span className="text-[11px] text-slate-400">
              左側編輯 Markdown · 右側即時渲染預覽
            </span>
          </div>

          <div className="grid min-h-[540px] divide-y divide-slate-200 lg:grid-cols-2 lg:divide-x lg:divide-y-0 dark:divide-slate-800">
            <textarea
              ref={textareaRef}
              value={contentMd}
              onChange={(e) => setContentMd(e.target.value)}
              spellCheck={false}
              placeholder="在此撰寫 Markdown 講義內容..."
              className="h-[580px] w-full resize-none bg-white p-5 font-mono text-[13.5px] leading-relaxed text-slate-900 outline-none dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="h-[580px] overflow-y-auto bg-white p-6 dark:bg-slate-900/40">
              <MarkdownRenderer content={contentMd} />
            </div>
          </div>
        </section>

        {/* Quizzes Manager */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                隨堂測驗題庫（{quizzes.length} 題）
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                掛載於此篇講義最下方，學生可免登入即時作答與查看解析
              </p>
            </div>
            <button
              type="button"
              onClick={addQuiz}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              <Plus className="h-3.5 w-3.5" />
              新增題目
            </button>
          </div>

          {quizzes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-400 dark:border-slate-800">
              尚未新增題目，點擊右上角「新增題目」即可建立隨堂選擇題
            </p>
          ) : (
            <div className="space-y-5">
              {quizzes.map((quiz, qIdx) => (
                <div
                  key={qIdx}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">
                      第 {qIdx + 1} 題
                    </span>
                    <button
                      type="button"
                      onClick={() => removeQuiz(qIdx)}
                      className="inline-flex items-center gap-1 text-xs text-rose-500 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      刪除此題
                    </button>
                  </div>

                  <input
                    type="text"
                    placeholder="輸入題目內容..."
                    value={quiz.question}
                    onChange={(e) =>
                      updateQuiz(qIdx, { question: e.target.value })
                    }
                    className="mb-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                  />

                  <div className="mb-3 grid gap-2 sm:grid-cols-2">
                    {quiz.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name={`quiz-correct-${qIdx}`}
                          checked={quiz.correct_index === optIdx}
                          onChange={() =>
                            updateQuiz(qIdx, { correct_index: optIdx })
                          }
                          title="設為正確答案"
                          className="h-4 w-4 accent-emerald-600"
                        />
                        <input
                          type="text"
                          placeholder={`選項 ${String.fromCharCode(65 + optIdx)}`}
                          value={opt}
                          onChange={(e) =>
                            updateQuizOption(qIdx, optIdx, e.target.value)
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                        />
                      </div>
                    ))}
                  </div>

                  <input
                    type="text"
                    placeholder="答案解析（學生作答後顯示）"
                    value={quiz.explanation}
                    onChange={(e) =>
                      updateQuiz(qIdx, { explanation: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950"
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
