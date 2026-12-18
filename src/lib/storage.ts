"use client";

export interface BookmarkedLesson {
  slug: string;
  title: string;
  categoryTitle: string;
  savedAt: string;
}

const BOOKMARKS_KEY = "fintech-docs-bookmarks-v1";
const QUIZ_ANSWERS_KEY = "fintech-docs-quiz-answers-v1";
export const BOOKMARKS_EVENT = "fintech-bookmarks-updated";

export function readBookmarks(): BookmarkedLesson[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeBookmarks(list: BookmarkedLesson[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT));
  } catch {
    // ignore quota errors
  }
}

export function toggleBookmark(item: Omit<BookmarkedLesson, "savedAt">): boolean {
  const current = readBookmarks();
  const exists = current.some((b) => b.slug === item.slug);
  if (exists) {
    writeBookmarks(current.filter((b) => b.slug !== item.slug));
    return false;
  }
  writeBookmarks([
    { ...item, savedAt: new Date().toISOString() },
    ...current,
  ]);
  return true;
}

export type QuizAnswerRecord = Record<string, number>; // quizId -> selectedIndex

export function readQuizAnswers(lessonId: string): QuizAnswerRecord {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(QUIZ_ANSWERS_KEY);
    if (!raw) return {};
    const all = JSON.parse(raw) as Record<string, QuizAnswerRecord>;
    return all[lessonId] ?? {};
  } catch {
    return {};
  }
}

export function writeQuizAnswers(
  lessonId: string,
  answers: QuizAnswerRecord
): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(QUIZ_ANSWERS_KEY);
    const all = raw ? (JSON.parse(raw) as Record<string, QuizAnswerRecord>) : {};
    all[lessonId] = answers;
    window.localStorage.setItem(QUIZ_ANSWERS_KEY, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
}
