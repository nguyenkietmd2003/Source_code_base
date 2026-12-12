import type { AbstractIntlMessages } from "next-intl";
import { z } from "zod";
import type { Locale } from "./routing";

const messagesModuleSchema = z.object({
  default: z.custom<AbstractIntlMessages>((value) => typeof value === "object" && value !== null),
});

export async function loadMessages(locale: Locale): Promise<AbstractIntlMessages> {
  const loaded: unknown = await import(`../../messages/${locale}.json`);
  return messagesModuleSchema.parse(loaded).default;
}
