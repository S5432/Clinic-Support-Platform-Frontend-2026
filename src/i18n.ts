
import i18next, { type i18n as I18nInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import { env } from "./config/env.js";

import en from "./locales/en.json";
import ptBR from "./locales/pt-BR.json";
import de from "./locales/de.json";
import nl from "./locales/nl.json";
import es from "./locales/es.json";

export const i18nInstance: I18nInstance = i18next.createInstance();

void i18nInstance.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    "pt-BR": { translation: ptBR },
    de: { translation: de },
    nl: { translation: nl },
    es: { translation: es },
  },

  lng: env.DEFAULT_LOCALE,
  fallbackLng: "en",

  interpolation: {
    escapeValue: false,
  },

  returnNull: false,
});

export const i18n: I18nInstance = i18nInstance;
