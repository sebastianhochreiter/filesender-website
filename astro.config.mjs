import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://filesender.org",
  integrations: [sitemap({ i18n: { defaultLocale: "en", locales: { en: "en", de: "de" } } })],
  build: { inlineStylesheets: "auto" },
});
