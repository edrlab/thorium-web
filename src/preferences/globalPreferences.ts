import { matchLocale, supportedLocales } from "@/i18n/supported-locales";

export interface ThGlobalPreferences {
  locale?: string;
}

export const createGlobalPreferences = (params: ThGlobalPreferences): ThGlobalPreferences => {
  if (!params.locale) return params;

  const locale = matchLocale(params.locale);
  if (!locale) {
    console.warn(`Locale "${ params.locale }" is not supported. Supported locales: ${ supportedLocales.join(", ") }. Falling back to browser/OS language settings.`);
  }
  return { ...params, locale };
};
