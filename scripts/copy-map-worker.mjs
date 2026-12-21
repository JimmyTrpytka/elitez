// Zkopíruje pomocný skript mapy (worker MapLibre) do public/, aby ho prohlížeč
// našel na stejné adrese. Knihovna ho jinak hledá vedle sebe v sestavených
// souborech, kde po sestavení není → mapa zůstane prázdná.
import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("public/vendor", { recursive: true });
copyFileSync(
  "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs",
  "public/vendor/maplibre-gl-worker.js",
);
