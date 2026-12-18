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
      title?: string;
      slug?: string;
      description?: string;
      sort_order?: number;
    };

    const updates: Record<string, unknown> = {};
    if (body.title !== undefined) updates.title = body.title.trim();
    if (body.slug !== undefined) updates.slug = body.slug.trim().toLowerCase();
    if (body.description !== undefined)
      updates.description = body.description.trim();
    if (body.sort_order !== undefined)
      updates.sort_order = Number(body.sort_order);

    const supabase = getAdminSupabase();
    const { data, error } = await supabase
      .from("categories")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    return NextResponse.json({ category: data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "更新分類失敗";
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
    const { error } = await supabase.from("categories").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "刪除分類失敗";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
