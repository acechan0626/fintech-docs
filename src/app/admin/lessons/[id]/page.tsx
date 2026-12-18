import { LessonEditor } from "@/components/admin/LessonEditor";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminLessonById } from "@/lib/data";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface AdminLessonPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminLessonPage({
  params,
}: AdminLessonPageProps) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const { id } = await params;
  const data = await getAdminLessonById(id);
  if (!data) notFound();

  return (
    <LessonEditor
      lesson={data.lesson}
      initialQuizzes={data.quizzes}
      categories={data.categories}
      canWrite={data.canWrite}
    />
  );
}
