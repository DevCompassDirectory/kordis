// The texts of tekenen (namespaces sign and signing) load with D3, G2 and the buttons that put a document up
// for signing (ARCHITECTUUR 3.2, 3.73).
import sign from "./locales/nl/sign.json";
import signing from "./locales/nl/signing.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "sign")) i18next.addResourceBundle("nl", "sign", sign);
if (!i18next.hasResourceBundle("nl", "signing")) i18next.addResourceBundle("nl", "signing", signing);
