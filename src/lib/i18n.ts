import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import Backend from "i18next-http-backend";

i18n
  // load translation using http -> see /public/locales (i.e. https://github.com/i18next/react-i18next/tree/master/example/react/public/locales)
  // learn more: https://github.com/i18next/i18next-http-backend
  // want your translations to be loaded from a professional CDN? => https://github.com/locize/react-tutorial#step-2---use-the-locize-cdn
  .use(Backend)
  // detect user language
  // learn more: https://github.com/i18next/i18next-browser-languageDetector
  .use(LanguageDetector)
  // pass the i18n instance to react-i18next.
  .use(initReactI18next)
  // init i18next
  // for all options read: https://www.i18next.com/overview/configuration-options
  .init({
    backend: {
      loadPath: `/locales/{{lng}}/{{ns}}.json?v=${import.meta.env.VITE_APP_VERSION || "dev"}`,
    },

    fallbackLng: "pt-BR",
    debug: import.meta.env.DEV,

    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },

    detection: {
      order: ["querystring", "localStorage"],
      caches: ["localStorage"],
    },

    // supported languages
    supportedLngs: ["en", "pt-BR"],

    // non-explicit whitelist (if user has 'pt', we want 'pt-BR' if possible, or fallback)
    load: "currentOnly",
  });

// Screen readers and hyphenation follow the language on screen.
i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
});

export default i18n;
