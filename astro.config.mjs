import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://alexburrows.net",
  integrations: [
    react(),
    sitemap({
      changefreq: "monthly",
      priority: 1.0,
      lastmod: new Date(),
      filter: (page) => !page.endsWith("/404") && !page.endsWith("/404/"),
    }),
  ],
  output: "static",
  vite: {
    plugins: [tailwindcss()],
  },
});
