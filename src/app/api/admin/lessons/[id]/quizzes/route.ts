import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

interface QuizInput {
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  sort_order?: number;
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "未登入管理員帳號" }, { status: 401 });
  }

  try {
    const { id: lessonId } = await context.params;
    const body = (await req.json()) as { quizzes?: QuizInput[] };
    const quizzes = Array.isArray(body.quizzes) ? body.quizzes : [];

    const supabase = getAdminSupabase();

    // Remove existing quizzes for this lesson and insert updated list
    const { error: delError } = await supabase
      .from("quizzes")
      .delete()
      .eq("lesson_id", lessonId);

    if (delError) {
      return NextResponse.json({ error: delError.message }, { status: 400 });
    }

    const cleaned = quizzes
      .filter((q) => q.question.trim().length > 0)
      .map((q, idx) => ({
        lesson_id: lessonId,
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()).filter(Boolean),
        correct_index: Math.max(0, Number(q.correct_index) || 0),
        explanation: (q.explanation ?? "").trim(),
        sort_order: idx + 1,
      }));

    let inserted: unknown[] = [];
    if (cleaned.length > 0) {
      const { data, error: insError } = await supabase
        .from("quizzes")
        .insert(cleaned)
        .select("*")
        .order("sort_order", { ascending: true });

      if (insError) {
        return NextResponse.json({ error: insError.message }, { status: 400 });
      }
      inserted = data ?? [];
    }

    revalidatePath("/");
    return NextResponse.json({ quizzes: inserted });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "儲存題庫失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
