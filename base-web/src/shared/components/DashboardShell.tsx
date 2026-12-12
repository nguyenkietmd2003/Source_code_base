import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/shared/i18n/navigation";
import { HeaderActions } from "./HeaderActions";
import { MobileNavigation } from "./MobileNavigation";
import { SidebarNavigation } from "./SidebarNavigation";

export function DashboardShell({ children }: { children: ReactNode }) {
  const t = useTranslations("Common");

  return (
    <div className="flex min-h-svh">
      <aside className="hidden w-64 shrink-0 border-r bg-sidebar p-4 text-sidebar-foreground md:block">
        <Link href="/" className="mb-6 block px-3 text-lg font-semibold">
          {t("appName")}
        </Link>
        <SidebarNavigation />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-between border-b px-4">
          <MobileNavigation />
          <div className="ml-auto">
            <HeaderActions />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
