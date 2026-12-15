/**
 * List of supported locales in the application.
 * These locales are used for i18n configuration and language selection.
 */
export const supportedLocales = ["ar","da", "en", "es", "et", "fi", "fr", "it", "lt", "pl", "pt-BR", "pt-PT", "sv", "ta"] as const;

export type SupportedLocale = typeof supportedLocales[number];

/**
 * Type guard to check if a string is a supported locale
 * @param locale The locale string to check
 * @returns boolean indicating if the locale is supported
 */
export const isSupportedLocale = (locale: string): locale is SupportedLocale => {
  return supportedLocales.includes(locale as SupportedLocale);
};

/**
 * Matches a BCP 47 tag against a list of locales:
 * exact tag first (pt-BR), then its base language (en-GB → en),
 * then the first regional variant of that language (pt → pt-BR).
 * @param locale The locale string to match
 * @param locales The locales to match against, Thorium's supported locales by default
 * @returns The matching locale, or undefined when the language isn't in the list
 */
export const matchLocale = (locale: string, locales: readonly string[] = supportedLocales): string | undefined => {
  if (locales.includes(locale)) return locale;
  const languageCode = locale.split("-")[0];
  if (locales.includes(languageCode)) return languageCode;
  return locales.find(supported => supported.split("-")[0] === languageCode);
};
