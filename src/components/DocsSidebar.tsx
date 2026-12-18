"use client";

import type { CategoryWithLessons } from "@/types/docs";
import { ChevronDown, ChevronRight, FileText, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

interface DocsSidebarProps {
  tree: CategoryWithLessons[];
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function DocsSidebar({
  tree,
  mobileOpen,
  onCloseMobile,
}: DocsSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleCategory = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const navContent = (
    <nav className="space-y-5 px-3 py-5">
      {tree.map((category) => {
        const isCollapsed = Boolean(collapsed[category.id]);
        return (
          <div key={category.id}>
            <button
              type="button"
              onClick={() => toggleCategory(category.id)}
              className="mb-1.5 flex w-full items-center justify-between rounded-lg px-2 py-1 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200"
            >
              <span className="truncate">{category.title}</span>
              {isCollapsed ? (
                <ChevronRight className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" />
              )}
            </button>

            {!isCollapsed && (
              <ul className="space-y-0.5 border-l border-slate-200 pl-2 dark:border-slate-800">
                {category.lessons.length === 0 ? (
                  <li className="px-2.5 py-1.5 text-xs text-slate-400">
                    尚無已發布講義
                  </li>
                ) : (
                  category.lessons.map((lesson) => {
                    const href = `/docs/${lesson.slug}`;
                    const active = pathname === href;
                    return (
                      <li key={lesson.id}>
                        <Link
                          href={href}
                          onClick={onCloseMobile}
                          className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition ${
                            active
                              ? "bg-emerald-50 font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100"
                          }`}
                        >
                          <FileText className="h-3.5 w-3.5 shrink-0 opacity-70" />
                          <span className="truncate">{lesson.title}</span>
                        </Link>
                      </li>
                    );
                  })
                )}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-slate-200 dark:border-slate-800 lg:block">
        <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto">
          {navContent}
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        >
          <div
            className="h-full w-72 overflow-y-auto border-r border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-950"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                課程目錄
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
