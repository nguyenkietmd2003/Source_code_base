import { defineRouting } from "next-intl/routing";
import { publicEnv } from "@/shared/config/env";

export const LOCALES = ["vi", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: publicEnv.NEXT_PUBLIC_DEFAULT_LOCALE,
  localePrefix: "always",
});
