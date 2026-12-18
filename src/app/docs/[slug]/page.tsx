import { DocsShell } from "@/components/DocsShell";
import { LessonActions } from "@/components/LessonActions";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { QuizSection } from "@/components/QuizSection";
import {
  getPublishedLessonBySlug,
  getPublishedTree,
  getSearchableLessons,
} from "@/lib/data";
import { estimateReadingMinutes, extractToc } from "@/lib/markdown";
import { ArrowLeft, ArrowRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface LessonPageProps {
  params: Promise<{ slug: string }>;
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { slug } = await params;

  const [data, tree, searchableLessons] = await Promise.all([
    getPublishedLessonBySlug(slug),
    getPublishedTree(),
    getSearchableLessons(),
  ]);

  if (!data) notFound();

  const { lesson, category, quizzes } = data;
  const toc = extractToc(lesson.content_md);
  const readingMinutes = estimateReadingMinutes(lesson.content_md);

  const flatLessons = tree.flatMap((cat) => cat.lessons);
  const currentIndex = flatLessons.findIndex((item) => item.slug === lesson.slug);
  const prevLesson = currentIndex > 0 ? flatLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < flatLessons.length - 1
      ? flatLessons[currentIndex + 1]
      : null;

  return (
    <DocsShell
      tree={tree}
      searchableLessons={searchableLessons}
      toc={toc}
      showSidebar
    >
      <article>
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Link href="/" className="hover:text-emerald-600 dark:hover:text-emerald-400">
            首頁
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{category?.title ?? "講義"}</span>
        </div>

        {/* Header */}
        <header className="mb-8 border-b border-slate-200 pb-6 dark:border-slate-800">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            {lesson.title}
          </h1>
          {lesson.summary && (
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              {lesson.summary}
            </p>
          )}
          <div className="mt-4">
            <LessonActions
              slug={lesson.slug}
              title={lesson.title}
              categoryTitle={category?.title ?? "金融科技"}
              readingMinutes={readingMinutes}
            />
          </div>
        </header>

        {/* Markdown Body */}
        <MarkdownRenderer content={lesson.content_md} />

        {/* Interactive Quiz */}
        <QuizSection lessonId={lesson.id} quizzes={quizzes} />

        {/* Prev / Next Navigation */}
        <nav className="mt-12 grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2 dark:border-slate-800">
          {prevLesson ? (
            <Link
              href={`/docs/${prevLesson.slug}`}
              className="group flex flex-col rounded-xl border border-slate-200 p-4 transition hover:border-emerald-500/50 dark:border-slate-800"
            >
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" />
                上一篇
              </span>
              <span className="mt-1 font-medium text-slate-900 group-hover:text-emerald-600 dark:text-slate-100 dark:group-hover:text-emerald-400">
                {prevLesson.title}
              </span>
            </Link>
          ) : (
            <div />
          )}

          {nextLesson ? (
            <Link
              href={`/docs/${nextLesson.slug}`}
              className="group flex flex-col items-end rounded-xl border border-slate-200 p-4 text-right transition hover:border-emerald-500/50 dark:border-slate-800"
            >
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                下一篇
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
              <span className="mt-1 font-medium text-slate-900 group-hover:text-emerald-600 dark:text-slate-100 dark:group-hover:text-emerald-400">
                {nextLesson.title}
              </span>
            </Link>
          ) : null}
        </nav>
      </article>
    </DocsShell>
  );
}
