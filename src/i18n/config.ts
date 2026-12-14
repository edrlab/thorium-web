import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";
import { InitOptions } from "i18next";
import { matchLocale, supportedLocales } from "./supported-locales";

export const DEFAULT_CONFIG: InitOptions = {
  fallbackLng: "en",
  load: "all",
  supportedLngs: supportedLocales,
  detection: {
    order: ["navigator"],
    caches: []
  },
  interpolation: {
    escapeValue: false
  },
  backend: {
    loadPath: "/locales/{{lng}}/{{ns}}.json"
  },
  ns: ["thorium-shared", "thorium-web"],
  defaultNS: ["thorium-web", "thorium-shared"],
  returnEmptyString: false
};

export const initI18n = async (options: Partial<InitOptions> = {}) => {
  if (i18n.isInitialized) {
    return i18n;
  }

  const config = { ...DEFAULT_CONFIG, ...options };
  const { supportedLngs } = config;

  return i18n
    .use(Backend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      ...config,
      detection: {
        // i18next prefers an exact match anywhere in the list over a base match earlier in it,
        // so en-GB is matched to en here for the first preferred language to win.
        convertDetectedLanguage: (lng: string) => (supportedLngs && matchLocale(lng, supportedLngs)) || lng,
        ...config.detection
      }
    });
};

export { i18n };