import { getTranslations } from "next-intl/server";
import { SystemStatusCard } from "@/features/system-status";
import { PageHeader } from "@/shared/components/PageHeader";

export default async function DashboardPage() {
  const t = await getTranslations("Dashboard");

  return (
    <>
      <PageHeader title={t("title")} description={t("description")} />
      <div className="grid gap-4 lg:grid-cols-2">
        <SystemStatusCard />
      </div>
    </>
  );
}
