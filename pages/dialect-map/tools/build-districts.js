#!/usr/bin/env node
/* Собирает districts.js — границы ВСЕХ районов и городских округов Новосибирской области.
   Запуск: node tools/build-districts.js
   Требуется Node 18+ (встроенный fetch) и интернет.

   Алгоритм:
   1. Nominatim находит relation Новосибирской области.
   2. OSM API отдаёт список её подобластей (role=subarea) — это все районы и округа.
   3. Nominatim lookup возвращает их геометрию одним запросом.
   Цветными на карте становятся только районы, добавленные в data.js; остальные рисуются серым. */
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const OUT_FILE = path.join(ROOT, "districts.js");
const REGION = "Новосибирская область";
const USER_AGENT = "dialect-map/1.0 (educational project)";
const NOMINATIM = "https://nominatim.openstreetmap.org";
const OSM_API = "https://api.openstreetmap.org/api/0.6";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.json();
}

async function getRegionRelationId() {
  const url =
    `${NOMINATIM}/search?` +
    new URLSearchParams({ q: REGION, format: "jsonv2", limit: "1" });
  const list = await getJson(url);
  if (!list.length) throw new Error(`не найден регион «${REGION}»`);
  if (list[0].osm_type !== "relation") throw new Error("регион найден не как relation");
  return list[0].osm_id;
}

async function getSubareaIds(relationId) {
  const data = await getJson(`${OSM_API}/relation/${relationId}.json`);
  const rel = data.elements.find((e) => e.type === "relation");
  if (!rel) throw new Error("не удалось прочитать relation области");
  return rel.members
    .filter((m) => m.type === "relation" && m.role === "subarea")
    .map((m) => m.ref);
}

async function getPlaces(ids) {
  const url =
    `${NOMINATIM}/lookup?` +
    new URLSearchParams({
      osm_ids: ids.map((id) => "R" + id).join(","),
      format: "jsonv2",
      polygon_geojson: "1",
    });
  const list = await getJson(url);
  const byId = new Map(list.map((x) => [x.osm_id, x]));
  return ids.map((id) => {
    const place = byId.get(id);
    if (!place) throw new Error(`Nominatim не вернул геометрию для relation ${id}`);
    return place;
  });
}

function roundCoords(coords, digits = 5) {
  if (typeof coords === "number") return Number(coords.toFixed(digits));
  return coords.map((c) => roundCoords(c, digits));
}

(async () => {
  console.log("Ищу Новосибирскую область в Nominatim...");
  const regionId = await getRegionRelationId();
  await sleep(1100);

  const ids = await getSubareaIds(regionId);
  console.log(`Подобластей области: ${ids.length}`);

  await sleep(1100);
  const places = await getPlaces(ids);

  const features = places.map((place) => {
    const g = place.geojson;
    if (!g || (g.type !== "Polygon" && g.type !== "MultiPolygon")) {
      throw new Error(`нет полигона: ${place.display_name}`);
    }
    return {
      type: "Feature",
      properties: { name: place.display_name.split(",")[0].trim() },
      geometry: { type: g.type, coordinates: roundCoords(g.coordinates) },
    };
  });

  const names = features.map((f) => f.properties.name);
  if (new Set(names).size !== names.length) {
    console.warn("Внимание: среди названий есть повторы — проверьте data.js.");
  }

  const fc = { type: "FeatureCollection", features };
  const out =
    "/* Границы районов Новосибирской области. Данные: OpenStreetMap contributors (ODbL).\n" +
    "   Файл собран скриптом tools/build-districts.js — вручную не редактируйте. */\n" +
    "window.DISTRICTS_GEOJSON = " +
    JSON.stringify(fc) +
    ";\n";

  fs.writeFileSync(OUT_FILE, out);
  console.log(
    `Готово: ${features.length} районов и округов → ${path.relative(process.cwd(), OUT_FILE)}`
  );
})().catch((err) => {
  console.error(`\nОшибка: ${err.message}`);
  process.exit(1);
});
