import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "未登入管理員帳號" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      category_id?: string;
      title?: string;
      slug?: string;
      summary?: string;
      content_md?: string;
      status?: "draft" | "published";
      sort_order?: number;
    };

    const title = (body.title ?? "").trim();
    const slug = (body.slug ?? "").trim().toLowerCase();
    const categoryId = (body.category_id ?? "").trim();

    if (!title || !slug || !categoryId) {
      return NextResponse.json(
        { error: "標題、網址代碼（slug）與所屬分類為必填" },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("lessons")
      .insert({
        category_id: categoryId,
        title,
        slug,
        summary: (body.summary ?? "").trim(),
        content_md: body.content_md ?? `# ${title}\n\n開始撰寫金融科技講義內容...\n`,
        status: body.status === "published" ? "published" : "draft",
        sort_order: Number(body.sort_order ?? 0),
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath(`/docs/${data.slug}`);
    return NextResponse.json({ lesson: data }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "建立講義失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
