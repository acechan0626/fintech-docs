"use client";

import { BOOKMARKS_EVENT, readBookmarks } from "@/lib/storage";
import {
  Bookmark,
  Landmark,
  Menu,
  Search,
  Settings,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";

interface TopNavProps {
  onOpenSearch: () => void;
  onOpenBookmarks: () => void;
  onOpenMobileMenu?: () => void;
  showMenuButton?: boolean;
}

export function TopNav({
  onOpenSearch,
  onOpenBookmarks,
  onOpenMobileMenu,
  showMenuButton = false,
}: TopNavProps) {
  const [bookmarkCount, setBookmarkCount] = useState(0);

  useEffect(() => {
    const sync = () => setBookmarkCount(readBookmarks().length);
    sync();
    window.addEventListener(BOOKMARKS_EVENT, sync);
    return () => window.removeEventListener(BOOKMARKS_EVENT, sync);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex h-full max-w-[90rem] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          {showMenuButton && onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="開啟課程目錄"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
              <Landmark className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                FinTech 學院
              </span>
              <span className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">
                金融科技知識庫
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-9 items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-slate-700"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">搜尋講義...</span>
            <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 md:inline">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenBookmarks}
            title="我的收藏"
            className="relative inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Bookmark className="h-4 w-4" />
            <span className="hidden sm:inline">收藏</span>
            {bookmarkCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold text-white">
                {bookmarkCount}
              </span>
            )}
          </button>

          <ThemeToggle />

          <Link
            href="/admin"
            title="後台管理"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">後台</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
