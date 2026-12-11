import "i18next";
import content from "@i18n/hy/content.json";
import main from "@i18n/hy/main.json";
import translation from "@i18n/hy/translation.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: {
      content: typeof content;
      main: typeof main;
      translation: typeof translation;
    };
  }
}