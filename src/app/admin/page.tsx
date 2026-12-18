import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { isAdminAuthenticated } from "@/lib/auth";
import { getAdminOverview } from "@/lib/data";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const { categories, lessons, canWrite } = await getAdminOverview();

  return (
    <AdminDashboard
      initialCategories={categories}
      initialLessons={lessons}
      canWrite={canWrite}
    />
  );
}
