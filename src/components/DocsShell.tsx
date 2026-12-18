"use client";

import type { CategoryWithLessons, SearchableLesson, TocItem } from "@/types/docs";
import { useEffect, useState } from "react";
import { BookmarksModal } from "./BookmarksModal";
import { DocsSidebar } from "./DocsSidebar";
import { SearchModal } from "./SearchModal";
import { TableOfContents } from "./TableOfContents";
import { TopNav } from "./TopNav";

interface DocsShellProps {
  tree: CategoryWithLessons[];
  searchableLessons: SearchableLesson[];
  toc?: TocItem[];
  showSidebar?: boolean;
  children: React.ReactNode;
}

export function DocsShell({
  tree,
  searchableLessons,
  toc = [],
  showSidebar = true,
  children,
}: DocsShellProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <TopNav
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBookmarks={() => setBookmarksOpen(true)}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        showMenuButton={showSidebar}
      />

      {showSidebar ? (
        <div className="mx-auto flex max-w-[90rem]">
          <DocsSidebar
            tree={tree}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
          <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12">
            <div className="mx-auto flex max-w-5xl gap-10">
              <div className="min-w-0 flex-1">{children}</div>
              <TableOfContents items={toc} />
            </div>
          </main>
        </div>
      ) : (
        <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">{children}</main>
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        lessons={searchableLessons}
      />
      <BookmarksModal
        open={bookmarksOpen}
        onClose={() => setBookmarksOpen(false)}
      />
    </div>
  );
}
