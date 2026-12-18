"use client";

import {
  BOOKMARKS_EVENT,
  readBookmarks,
  toggleBookmark,
} from "@/lib/storage";
import { Bookmark, Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface LessonActionsProps {
  slug: string;
  title: string;
  categoryTitle: string;
  readingMinutes: number;
}

export function LessonActions({
  slug,
  title,
  categoryTitle,
  readingMinutes,
}: LessonActionsProps) {
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    const sync = () => {
      const list = readBookmarks();
      setBookmarked(list.some((b) => b.slug === slug));
    };
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    return () => window.removeEventListener(BOOKMARKS_EVENT, sync);
  }, [slug]);

  const handleToggle = () => {
    const saved = toggleBookmark({ slug, title, categoryTitle });
    setBookmarked(saved);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
      <span className="inline-flex items-center gap-1.5">
        <Clock className="h-3.5 w-3.5" />
        預計閱讀 {readingMinutes} 分鐘
      </span>
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium transition ${
          bookmarked
            ? "border-emerald-500/40 bg-emerald-50 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-300"
            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-700"
        }`}
      >
        <Bookmark
          className={`h-3.5 w-3.5 ${bookmarked ? "fill-current" : ""}`}
        />
        {bookmarked ? "已收藏" : "收藏講義"}
      </button>
    </div>
  );
}
