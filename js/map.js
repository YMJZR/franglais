// Accurate Western Europe map (Lambert Conformal Conic) generated from GeoJSON.
// France: 13 metropolitan regions; UK: 4 constituent countries; neighbours: Natural Earth 50m.
import { MAP_DATA } from "./map-data.js";

export const REGION_ORDER = MAP_DATA.france.map((r) => r.id);

const PALETTE = [
  "#2F527E", "#3F6E8F", "#4E8C9A", "#6FA6A0", "#8FB69A",
  "#D98A4E", "#C96A6A", "#B85C7A", "#8E6C9E", "#6C7FB0",
  "#4F77A8", "#E0A458", "#7A9E7E",
];

function esc(s) {
  return String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function langName(obj, lang) {
  if (lang === "zh") return obj.zh;
  if (lang === "fr") return obj.fr;
  return obj.en || obj.fr;
}

const NEIGHBOR_LABELS = new Set(["spain", "italy", "germany", "belgium", "switzerland", "netherlands", "ireland"]);

function defs() {
  return `<defs>
    <pattern id="unionJack" width="40" height="24" patternUnits="userSpaceOnUse">
      <rect width="40" height="24" fill="#1D3557"/>
      <path d="M0 0 L40 24 M40 0 L0 24" stroke="#FFFDF8" stroke-width="5"/>
      <path d="M0 0 L40 24 M40 0 L0 24" stroke="#E63946" stroke-width="2.2"/>
      <path d="M20 0 V24 M0 12 H40" stroke="#FFFDF8" stroke-width="7"/>
      <path d="M20 0 V24 M0 12 H40" stroke="#E63946" stroke-width="3.4"/>
    </pattern>
    <pattern id="alsaceHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="#A8A8A8"/>
      <line x1="0" y1="0" x2="0" y2="6" stroke="#8C8C8C" stroke-width="2"/>
    </pattern>
  </defs>`;
}

function neighborPaths(lang) {
  return MAP_DATA.neighbors.map((c) => `<path class="country" d="${c.path}" data-country="${esc(c.id)}"><title>${esc(langName(c, lang))}</title></path>`).join("");
}

function neighborLabels(lang) {
  return MAP_DATA.neighbors
    .filter((c) => NEIGHBOR_LABELS.has(c.id))
    .map((c) => `<text class="map-label neighbor-label" x="${c.x}" y="${c.y}" text-anchor="middle" dominant-baseline="middle">${esc(langName(c, lang))}</text>`)
    .join("");
}

export function modernMapSVG(regions, lang = "zh") {
  const byId = new Map(MAP_DATA.france.map((r) => [r.id, r]));
  const regionPaths = REGION_ORDER.map((id, i) => {
    const r = byId.get(id);
    const data = regions.find((x) => x.id === id);
    const label = data ? (lang === "zh" ? data.name_cn : data.name_fr) : langName(r, lang);
    return `<path class="region" d="${r.path}" fill="${PALETTE[i % PALETTE.length]}" data-region="${id}" role="button" tabindex="0" aria-label="${esc(label)}"><title>${esc(label)}</title></path>`;
  }).join("");
  const regionNumbers = REGION_ORDER.map((id, i) => {
    const r = byId.get(id);
    return `<text class="map-label region-num" x="${r.x}" y="${r.y}" text-anchor="middle" dominant-baseline="middle">${i + 1}</text>`;
  }).join("");
  const uk = MAP_DATA.uk.map((u) => `<path class="uk-part" d="${u.path}" fill="url(#unionJack)" data-uk="${u.id}" role="button" tabindex="0" aria-label="${esc(langName(u, lang))}"><title>${esc(langName(u, lang))}</title></path>`).join("");
  const ukLabel = MAP_DATA.uk.find((u) => u.id === "england");
  return `<svg class="map-svg europe-map" viewBox="${MAP_DATA.viewBox}" role="img" aria-label="France, United Kingdom and neighbours">
    ${defs()}
    <rect class="sea" x="0" y="0" width="${MAP_DATA.width}" height="${MAP_DATA.height}" fill="#E6F0F4"/>
    <g class="neighbors">${neighborPaths(lang)}</g>
    <g class="france">${regionPaths}</g>
    <g class="uk">${uk}</g>
    ${neighborLabels(lang)}
    ${regionNumbers}
    <text class="map-label uk-label" x="${ukLabel.x}" y="${ukLabel.y}" text-anchor="middle" dominant-baseline="middle">UK</text>
  </svg>`;
}

const HIST_LABELS = {
  normandie: { zh: "诺曼底", fr: "Normandie", en: "Normandy" },
  "ile-de-france": { zh: "法兰西岛", fr: "Île-de-France", en: "Île-de-France" },
  "nouvelle-aquitaine": { zh: "阿基坦", fr: "Aquitaine", en: "Aquitaine" },
  "pays-de-la-loire": { zh: "安茹", fr: "Anjou", en: "Anjou" },
  occitanie: { zh: "图卢兹", fr: "Toulouse", en: "Toulouse" },
  "bourgogne-franche-comte": { zh: "勃艮第", fr: "Bourgogne", en: "Burgundy" },
};

export function historyMapSVG(year, lang = "zh") {
  // year: 1066_pre | 1066_post | 1337 | 1453
  const byId = new Map(MAP_DATA.france.map((r) => [r.id, r]));
  const regionClass = (id) => {
    if (id === "normandie") {
      if (year === "1066_pre") return "region hist-normandy";
      if (year === "1066_post") return "region hist-england";
      return "region hist-france";
    }
    if (id === "nouvelle-aquitaine" && year === "1337") return "region hist-held";
    return "region hist-france";
  };
  const regionPaths = REGION_ORDER.map((id) => {
    const r = byId.get(id);
    const clickable = id === "normandie";
    return `<path class="${regionClass(id)}" d="${r.path}" ${clickable ? 'data-fief="normandy" role="button" tabindex="0"' : ""}><title>${esc(HIST_LABELS[id] ? langName(HIST_LABELS[id], lang) : langName(r, lang))}</title></path>`;
  }).join("");
  const uk = MAP_DATA.uk.map((u) => {
    const cls = u.id === "england" ? "uk-part hist-england" : "uk-part hist-other";
    return `<path class="${cls}" d="${u.path}"><title>${esc(langName(u, lang))}</title></path>`;
  }).join("");
  const england = MAP_DATA.uk.find((u) => u.id === "england");
  const labelPos = {
    normandie: [103, 196],
    "ile-de-france": [136, 202],
    "pays-de-la-loire": [113, 238],
    "bourgogne-franche-comte": [171, 232],
  };
  const labels = Object.entries(HIST_LABELS).map(([id, lab]) => {
    const r = byId.get(id);
    if (!r) return "";
    const pos = labelPos[id] || [r.x, r.y - 9];
    return `<text class="map-label hist-label ${id === "normandie" ? "on-normandy" : "dark"}" x="${pos[0]}" y="${pos[1]}" text-anchor="middle">${esc(langName(lab, lang))}</text>`;
  }).join("");
  const calais = year === "1453"
    ? `<g class="marker-calais"><circle cx="${MAP_DATA.markers.calais[0]}" cy="${MAP_DATA.markers.calais[1]}" r="5.2" fill="#1D3557" stroke="#FFFDF8" stroke-width="1.8"/><text class="map-label on-dark" x="${MAP_DATA.markers.calais[0] - 6}" y="${MAP_DATA.markers.calais[1] - 9}" text-anchor="end">${lang === "zh" ? "加莱" : "Calais"}</text></g>`
    : "";
  const ponthieu = year === "1337"
    ? `<path class="hist-held overlay" d="${MAP_DATA.ponthieuOverlay}" data-fief="normandy"><title>Ponthieu</title></path>`
    : "";
  const alsace = `<path class="hist-hre overlay" d="${MAP_DATA.alsaceOverlay}" data-fief="alsace" role="button" tabindex="0"><title>${lang === "zh" ? "阿尔萨斯-洛林（属神圣罗马帝国）" : lang === "fr" ? "Alsace-Lorraine (Saint-Empire)" : "Alsace-Lorraine (Holy Roman Empire)"}</title></path>`;
  return `<svg class="map-svg europe-map" viewBox="${MAP_DATA.viewBox}" role="img" aria-label="Historical France and England schematic map">
    ${defs()}
    <rect class="sea" x="0" y="0" width="${MAP_DATA.width}" height="${MAP_DATA.height}" fill="#E6F0F4"/>
    <g class="neighbors">${neighborPaths(lang)}</g>
    <g class="france">${regionPaths}</g>
    ${alsace}
    ${ponthieu}
    <g class="uk">${uk}</g>
    <text class="map-label uk-label hist-uk-label" x="${england.x}" y="${england.y}" text-anchor="middle" dominant-baseline="middle">${lang === "zh" ? "英格兰" : lang === "fr" ? "Angleterre" : "England"}</text>
    ${neighborLabels(lang)}
    ${labels}
    ${calais}
  </svg>`;
}
