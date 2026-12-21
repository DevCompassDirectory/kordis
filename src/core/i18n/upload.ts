// The texts of uploading (namespace upload) load with the pages that upload (ARCHITECTUUR 3.2, 3.56):
// only UploadField imports this file, so the site never carries them.
import upload from "./locales/nl/upload.json";
import { i18next } from "./i18n";

if (!i18next.hasResourceBundle("nl", "upload")) i18next.addResourceBundle("nl", "upload", upload);
