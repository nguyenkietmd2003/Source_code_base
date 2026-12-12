import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Link } from "@/shared/i18n/navigation";
import { HeaderActions } from "./HeaderActions";

export function PublicShell({ children }: { children: ReactNode }) {
  const t = useTranslations("Common");

  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-14 items-center justify-between border-b px-4 md:px-6">
        <Link href="/" className="text-lg font-semibold">
          {t("appName")}
        </Link>
        <HeaderActions />
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}
