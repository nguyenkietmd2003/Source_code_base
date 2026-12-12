import { locale as rootLocale } from "next/root-params";
import { getRequestConfig } from "next-intl/server";
import { loadMessages } from "./load-messages";
import { resolveLocale } from "./resolve-locale";

export default getRequestConfig(async ({ locale: explicitLocale }) => {
  const locale = explicitLocale ?? resolveLocale(await rootLocale());
  return { locale, messages: await loadMessages(locale) };
});
