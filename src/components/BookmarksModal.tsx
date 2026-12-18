"use client";

import {
  BOOKMARKS_EVENT,
  readBookmarks,
  writeBookmarks,
  type BookmarkedLesson,
} from "@/lib/storage";
import { Bookmark, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface BookmarksModalProps {
  open: boolean;
  onClose: () => void;
}

export function BookmarksModal({ open, onClose }: BookmarksModalProps) {
  const [bookmarks, setBookmarks] = useState<BookmarkedLesson[]>([]);

  useEffect(() => {
    const sync = () => setBookmarks(readBookmarks());
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    return () => window.removeEventListener(BOOKMARKS_EVENT, sync);
  }, [open]);

  if (!open) return null;

  const remove = (slug: string) => {
    const next = bookmarks.filter((b) => b.slug !== slug);
    setBookmarks(next);
    writeBookmarks(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              我的收藏講義（{bookmarks.length}）
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3">
          {bookmarks.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              尚未收藏任何講義。閱讀文章時點擊「收藏講義」即可加入清單！
            </div>
          ) : (
            <ul className="space-y-1.5">
              {bookmarks.map((item) => (
                <li
                  key={item.slug}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 px-3.5 py-2.5 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                >
                  <Link
                    href={`/docs/${item.slug}`}
                    onClick={onClose}
                    className="min-w-0 flex-1"
                  >
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.categoryTitle}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(item.slug)}
                    title="移除收藏"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
