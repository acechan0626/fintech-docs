import { DocsShell } from "@/components/DocsShell";
import { getPublishedTree, getSearchableLessons } from "@/lib/data";
import {
  ArrowRight,
  BookOpen,
  Code2,
  FolderKanban,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tree, searchableLessons] = await Promise.all([
    getPublishedTree(),
    getSearchableLessons(),
  ]);

  const firstLesson = tree.flatMap((c) => c.lessons)[0];
  const totalLessons = tree.reduce((acc, c) => acc + c.lessons.length, 0);

  return (
    <DocsShell
      tree={tree}
      searchableLessons={searchableLessons}
      showSidebar={false}
    >
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-emerald-50/80 via-white to-slate-50 px-6 py-12 sm:px-12 sm:py-16 dark:border-slate-800 dark:from-emerald-950/30 dark:via-slate-950 dark:to-slate-900">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            金融科技系統化教學知識庫
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
            從 Open Banking 到量化分析，
            <span className="text-emerald-600 dark:text-emerald-400">
              掌握 FinTech 核心技術
            </span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            結合實戰程式碼範例、互動隨堂測驗與即時全站搜尋。所有教材由雲端資料庫動態驅動，隨時更新最新金融科技實務。
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {firstLesson ? (
              <Link
                href={`/docs/${firstLesson.slug}`}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
              >
                開始第一堂課
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : null}
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              進入後台 CMS
            </Link>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-6 sm:grid-cols-3 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <FolderKanban className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {tree.length} 大核心領域
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                開放銀行 · 量化分析 · 區塊鏈
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {totalLessons} 篇精選講義
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                支援收藏與隨堂測驗紀錄
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Code2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                實戰程式碼範例
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                語法高亮 · 一鍵複製 · Ctrl+K 搜尋
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories & Lessons */}
      <section className="mt-12">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              課程分類總覽
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              依主題循序閱讀，每篇講義底部皆附有隨堂測驗檢視學習成效
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tree.map((category) => (
            <div
              key={category.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-emerald-500/40 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/60"
            >
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                {category.title}
              </h3>
              {category.description && (
                <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                  {category.description}
                </p>
              )}

              <ul className="mt-5 flex-1 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                {category.lessons.length === 0 ? (
                  <li className="text-xs text-slate-400">尚無已發布講義</li>
                ) : (
                  category.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      <Link
                        href={`/docs/${lesson.slug}`}
                        className="group flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-emerald-950/50 dark:hover:text-emerald-300"
                      >
                        <span className="truncate">{lesson.title}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </DocsShell>
  );
}
