import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { Button } from "@/shared/ui/button";

export function HomeHero() {
  const t = useTranslations("Home");

  return (
    <section className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <h1 className="text-4xl font-bold tracking-tight md:text-5xl">{t("title")}</h1>
      <p className="text-lg text-muted-foreground">{t("subtitle")}</p>
      <Button asChild size="lg">
        <Link href="/dashboard">{t("goToDashboard")}</Link>
      </Button>
    </section>
  );
}
