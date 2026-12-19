import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { type Namespace, resources } from "./resources";

// Flat keys inside a namespace: a key can be a text and the start of another key (ARCHITECTUUR 3.12).
// The first part of a key names the namespace, so the code uses the keys as the documents write them.
void i18next.use(initReactI18next).init({
  lng: "nl",
  fallbackLng: false,
  resources: { nl: resources },
  ns: Object.keys(resources) as Namespace[],
  defaultNS: false,
  nsSeparator: ".",
  keySeparator: false,
  interpolation: { prefix: "{", suffix: "}", escapeValue: false },
  returnNull: false,
  initAsync: false,
  react: { useSuspense: false },
});

export { i18next };
