"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/ui/card";
import { Skeleton } from "@/shared/ui/skeleton";
import { useReadiness } from "../api/use-readiness";
import { HealthCheckList } from "./HealthCheckList";

export function SystemStatusCard() {
  const t = useTranslations("SystemStatus");
  const { data, isPending, isError, refetch, isFetching } = useReadiness();

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div className="space-y-1.5">
          <CardTitle>{t("title")}</CardTitle>
          <CardDescription>{t("description")}</CardDescription>
        </div>
        {data === undefined ? null : (
          <Badge variant={data.isReady ? "default" : "destructive"}>
            {data.isReady ? t("ready") : t("notReady")}
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {isPending ? (
          <Skeleton className="h-20 w-full" data-testid="system-status-loading" />
        ) : null}
        {isError ? (
          <div className="flex items-center justify-between gap-4" role="alert">
            <p className="text-sm text-destructive">{t("unreachable")}</p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void refetch()}
              disabled={isFetching}
            >
              <RefreshCw />
              {t("retry")}
            </Button>
          </div>
        ) : null}
        {data === undefined ? null : <HealthCheckList checks={data.checks} />}
      </CardContent>
    </Card>
  );
}
