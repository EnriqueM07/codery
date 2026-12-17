import { defineConfig, triggers } from "cf/config";

export default defineConfig({
  worker: {
    name: "codery-web",
    compatibilityDate: "2026-09-23",
    workersDev: true,
    triggers: [
      triggers.fetch({ pattern: "codery.mx/*", zone: "codery.mx" }),
      triggers.fetch({ pattern: "www.codery.mx/*", zone: "codery.mx" }),
    ],
  },
});
