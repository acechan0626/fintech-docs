import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "未登入管理員帳號" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      category_id?: string;
      title?: string;
      slug?: string;
      summary?: string;
      content_md?: string;
      status?: "draft" | "published";
      sort_order?: number;
    };

    const updates: Record<string, unknown> = {};
    if (body.category_id !== undefined) updates.category_id = body.category_id;
    if (body.title !== undefined) updates.title = body.title.trim();
    if (body.slug !== undefined) updates.slug = body.slug.trim().toLowerCase();
    if (body.summary !== undefined) updates.summary = body.summary.trim();
    if (body.content_md !== undefined) updates.content_md = body.content_md;
    if (body.status !== undefined) updates.status = body.status;
    if (body.sort_order !== undefined)
      updates.sort_order = Number(body.sort_order);

    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("lessons")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath(`/docs/${data.slug}`);
    return NextResponse.json({ lesson: data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "更新講義失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "未登入管理員帳號" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const supabase = getAdminSupabase();
    const { error } = await supabase.from("lessons").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "刪除講義失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
