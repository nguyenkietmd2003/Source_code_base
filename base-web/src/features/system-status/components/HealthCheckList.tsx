import { useTranslations } from "next-intl";
import { Badge } from "@/shared/ui/badge";
import type { HealthCheckResult } from "../api/fetch-readiness";

export function HealthCheckList({ checks }: { checks: readonly HealthCheckResult[] }) {
  const t = useTranslations("SystemStatus");

  return (
    <ul className="divide-y">
      {checks.map((check) => (
        <li key={check.name} className="flex items-center justify-between py-2 text-sm">
          <span className="font-medium">{check.name}</span>
          <span className="flex items-center gap-3 text-muted-foreground">
            {t("duration", { durationMs: check.durationMs })}
            <Badge variant={check.status === "up" ? "secondary" : "destructive"}>
              {check.status === "up" ? t("up") : t("down")}
            </Badge>
          </span>
        </li>
      ))}
    </ul>
  );
}
