import { getAdminSupabase, getPublicSupabase, isAdminWriteConfigured } from "@/lib/supabase";
import type {
  Category,
  CategoryWithLessons,
  Lesson,
  LessonSummary,
  Quiz,
  SearchableLesson,
} from "@/types/docs";

export async function getPublishedTree(): Promise<CategoryWithLessons[]> {
  const supabase = getPublicSupabase();
  const [catRes, lessonRes] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug, title, description, sort_order, created_at, updated_at")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, category_id, slug, title, summary, status, sort_order, updated_at")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (catRes.error) throw catRes.error;
  if (lessonRes.error) throw lessonRes.error;

  const categories = (catRes.data ?? []) as Category[];
  const lessons = (lessonRes.data ?? []) as LessonSummary[];

  const grouped = new Map<string, LessonSummary[]>();
  for (const lesson of lessons) {
    const list = grouped.get(lesson.category_id) ?? [];
    list.push(lesson);
    grouped.set(lesson.category_id, list);
  }

  return categories.map((cat) => ({
    ...cat,
    lessons: grouped.get(cat.id) ?? [],
  }));
}

export async function getSearchableLessons(): Promise<SearchableLesson[]> {
  const supabase = getPublicSupabase();
  const [catRes, lessonRes] = await Promise.all([
    supabase.from("categories").select("id, slug, title"),
    supabase
      .from("lessons")
      .select("id, category_id, slug, title, summary, content_md, sort_order")
      .eq("status", "published")
      .order("sort_order", { ascending: true }),
  ]);

  if (catRes.error) throw catRes.error;
  if (lessonRes.error) throw lessonRes.error;

  const catMap = new Map<string, { title: string; slug: string }>();
  for (const c of catRes.data ?? []) {
    catMap.set(c.id, { title: c.title, slug: c.slug });
  }

  return (lessonRes.data ?? []).map((lesson) => {
    const cat = catMap.get(lesson.category_id);
    return {
      id: lesson.id,
      slug: lesson.slug,
      title: lesson.title,
      summary: lesson.summary,
      content_md: lesson.content_md,
      categoryTitle: cat?.title ?? "未分類",
      categorySlug: cat?.slug ?? "",
    };
  });
}

export async function getPublishedLessonBySlug(slug: string): Promise<{
  lesson: Lesson;
  category: Category | null;
  quizzes: Quiz[];
} | null> {
  const supabase = getPublicSupabase();
  const { data: lesson, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) throw error;
  if (!lesson) return null;

  const [catRes, quizRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("id", lesson.category_id)
      .maybeSingle(),
    supabase
      .from("quizzes")
      .select("*")
      .eq("lesson_id", lesson.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  if (catRes.error) throw catRes.error;
  if (quizRes.error) throw quizRes.error;

  const quizzes: Quiz[] = (quizRes.data ?? []).map((q) => ({
    ...q,
    options: Array.isArray(q.options) ? q.options.map(String) : [],
  }));

  return {
    lesson: lesson as Lesson,
    category: (catRes.data as Category | null) ?? null,
    quizzes,
  };
}

export async function getAdminOverview(): Promise<{
  categories: Category[];
  lessons: LessonSummary[];
  canWrite: boolean;
}> {
  const canWrite = isAdminWriteConfigured();
  const client = canWrite ? getAdminSupabase() : getPublicSupabase();

  const [catRes, lessonRes] = await Promise.all([
    client
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    client
      .from("lessons")
      .select("id, category_id, slug, title, summary, status, sort_order, updated_at")
      .order("sort_order", { ascending: true })
      .order("updated_at", { ascending: false }),
  ]);

  if (catRes.error) throw catRes.error;
  if (lessonRes.error) throw lessonRes.error;

  return {
    categories: (catRes.data ?? []) as Category[],
    lessons: (lessonRes.data ?? []) as LessonSummary[],
    canWrite,
  };
}

export async function getAdminLessonById(id: string): Promise<{
  lesson: Lesson;
  quizzes: Quiz[];
  categories: Category[];
  canWrite: boolean;
} | null> {
  const canWrite = isAdminWriteConfigured();
  const client = canWrite ? getAdminSupabase() : getPublicSupabase();

  const [lessonRes, quizRes, catRes] = await Promise.all([
    client.from("lessons").select("*").eq("id", id).maybeSingle(),
    client
      .from("quizzes")
      .select("*")
      .eq("lesson_id", id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
    client
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true }),
  ]);

  if (lessonRes.error) throw lessonRes.error;
  if (!lessonRes.data) return null;
  if (quizRes.error) throw quizRes.error;
  if (catRes.error) throw catRes.error;

  return {
    lesson: lessonRes.data as Lesson,
    quizzes: (quizRes.data ?? []).map((q) => ({
      ...q,
      options: Array.isArray(q.options) ? q.options.map(String) : [],
    })),
    categories: (catRes.data ?? []) as Category[],
    canWrite,
  };
}
