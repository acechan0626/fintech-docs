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
      title?: string;
      slug?: string;
      description?: string;
      sort_order?: number;
    };

    const title = (body.title ?? "").trim();
    const slug = (body.slug ?? "").trim().toLowerCase();
    if (!title || !slug) {
      return NextResponse.json(
        { error: "分類名稱與網址代碼（slug）為必填" },
        { status: 400 }
      );
    }

    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("categories")
      .insert({
        title,
        slug,
        description: (body.description ?? "").trim(),
        sort_order: Number(body.sort_order ?? 0),
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    return NextResponse.json({ category: data }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "建立分類失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
