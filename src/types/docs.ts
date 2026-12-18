export interface Category {
  id: string;
  slug: string;
  title: string;
  description: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type LessonStatus = "draft" | "published";

export interface Lesson {
  id: string;
  category_id: string;
  slug: string;
  title: string;
  summary: string;
  content_md: string;
  status: LessonStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Quiz {
  id: string;
  lesson_id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface LessonSummary {
  id: string;
  category_id: string;
  slug: string;
  title: string;
  summary: string;
  status: LessonStatus;
  sort_order: number;
  updated_at: string;
}

export interface CategoryWithLessons extends Category {
  lessons: LessonSummary[];
}

export interface SearchableLesson {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content_md: string;
  categoryTitle: string;
  categorySlug: string;
}

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}
