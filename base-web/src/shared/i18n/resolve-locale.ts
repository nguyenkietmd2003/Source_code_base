import { hasLocale } from "next-intl";
import { routing, type Locale } from "./routing";

export function resolveLocale(value: string): Locale {
  return hasLocale(routing.locales, value) ? value : routing.defaultLocale;
}
