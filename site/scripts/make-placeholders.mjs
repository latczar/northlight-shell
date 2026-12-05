// Writes the flat SVG illustrations used by the demo site, plus assets/media.json.
// Kestrel Garage is fictional, so the site uses drawn placeholders instead of photographs.
// Usage: node scripts/make-placeholders.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");
const W = 1600, H = 1000;
// Daylight neutrals with the Northlight teal, a workshop amber and a toolbox red.
const C = {
  sky: "#DCE7EB", wall: "#E9EEF0", wall2: "#DCE3E6", render: "#ECE8DF", floor: "#C9D2D6", tarmac: "#B9C3C8",
  edge: "#C3CCD1", metal: "#AEB9BF", grey: "#8A959D", steel: "#6F7B83", slate: "#444C55", dark: "#2C3138", ink: "#1F2328",
  light: "#F6F8F8", glass: "#A9BDC5", teal: "#0F766E", tealDark: "#0B5E58", amber: "#F0C36A", red: "#C2463B",
  redDark: "#A33A31", wood: "#D8CDB8", hedge: "#9DB5A8", hedgeDark: "#86A193",
};
const font = 'font-family="Arial, Helvetica, sans-serif" font-weight="700"';
const scene = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${inner}</svg>\n`;
const rect = (x, y, w, h, fill, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const circle = (cx, cy, r, fill, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${extra}/>`;
const range = (n) => Array.from({ length: n }, (_, i) => i);
const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)].map((v) => Math.round(v));
// A room: wall, skirting and floor.
const room = (wall = C.wall, floor = C.floor, horizon = 800) => rect(0, 0, W, horizon, wall) + rect(0, horizon - 14, W, 14, C.edge) + rect(0, horizon, W, H - horizon, floor);

// A hatchback in side view, facing right: 540 by 160, wheels resting on y = 160.
const car = (x, y, paint = C.teal, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">` +
  `<path d="M22 132Q8 132 8 118L10 92Q12 76 30 74L122 70L192 24Q202 16 218 16L362 16Q380 16 392 28L452 70L508 76Q530 80 532 100L534 118Q534 132 520 132Z" fill="${paint}"/>` +
  `<path d="M206 30L272 30L272 66L148 68Z" fill="${C.glass}"/><path d="M284 30L356 30Q370 30 378 40L420 66L284 66Z" fill="${C.glass}"/>` +
  `<path d="M278 28V126M150 72V124" stroke="${C.ink}" stroke-opacity=".25" stroke-width="3"/>` +
  rect(300, 80, 26, 6, C.ink, ' opacity=".35" rx="3"') + rect(176, 80, 26, 6, C.ink, ' opacity=".35" rx="3"') +
  `<path d="M506 84Q526 86 528 100L506 100Z" fill="${C.amber}"/>` + rect(10, 86, 16, 18, C.red, ' rx="4"') +
  rect(8, 116, 526, 10, C.ink, ' opacity=".18"') +
  [124, 432].map((cx) => circle(cx, 126, 36, C.ink) + circle(cx, 126, 20, C.metal) + circle(cx, 126, 7, C.slate)).join("") + "</g>";

// A tyre on an alloy wheel, centred on (cx, cy).
const wheel = (cx, cy, r) => {
  const notches = range(36).map((i) => {
    const [x, y] = polar(cx, cy, r - 7, i * 10);
    return `<rect x="${x - 8}" y="${y - 12}" width="16" height="24" fill="${C.dark}" transform="rotate(${i * 10} ${x} ${y})"/>`;
  }).join("");
  const spokes = range(5).map((i) => {
    const [x, y] = polar(cx, cy, r * 0.56, i * 72 - 90);
    return `<path d="M${cx} ${cy}L${x} ${y}" stroke="${C.edge}" stroke-width="${Math.round(r * 0.17)}" stroke-linecap="round"/>`;
  }).join("");
  const nuts = range(5).map((i) => { const [x, y] = polar(cx, cy, r * 0.1, i * 72 - 54); return circle(x, y, Math.round(r * 0.022), C.slate); }).join("");
  return circle(cx, cy, r, C.ink) + notches + `<circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.8)}" fill="none" stroke="${C.dark}" stroke-width="5"/>` +
    circle(cx, cy, Math.round(r * 0.6), C.slate) + spokes + `<circle cx="${cx}" cy="${cy}" r="${Math.round(r * 0.585)}" fill="none" stroke="#D6DCDF" stroke-width="${Math.round(r * 0.05)}"/>` +
    circle(cx, cy, Math.round(r * 0.15), "#D6DCDF") + nuts + circle(cx, cy, Math.round(r * 0.06), C.teal);
};
const shadow = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.ink}" opacity=".12"/>`;
const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${rect(-8, 40, 16, 90, C.steel)}${circle(0, 0, 70, C.hedgeDark)}${circle(-45, 30, 50, C.hedge)}${circle(45, 25, 55, C.hedge)}</g>`;
const plant = (x, y) => `<path d="M${x - 34} ${y}L${x + 34} ${y}L${x + 26} ${y + 70}L${x - 26} ${y + 70}Z" fill="${C.slate}"/>` +
  [[-30, -60], [0, -80], [30, -55], [-14, -40], [16, -36]].map(([dx, dy]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="18" ry="40" fill="${C.hedgeDark}" transform="rotate(${dx} ${x + dx} ${y + dy})"/>`).join("");
const sign = (x, y, w, h, text, size, fill = C.ink) => rect(x, y, w, h, fill, ' rx="6"') +
  `<text x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" fill="#FFFFFF" font-size="${size}" ${font} text-anchor="middle" letter-spacing="${Math.round(size / 6)}">${text}</text>`;

const images = {
  // Wide street view, building on the right two thirds so it crops well on phones too.
  "kestrel-exterior.svg": scene(
    rect(0, 0, W, 820, C.sky) + tree(70, 380, 1.3) + tree(1540, 400, 1.2) +
    rect(0, 820, W, 120, C.tarmac) + rect(0, 940, W, 60, C.wall2) + rect(0, 936, W, 6, C.edge) +
    rect(120, 270, 1360, 36, C.slate) + rect(140, 306, 1320, 514, C.render) +
    sign(500, 330, 600, 86, "KESTREL GARAGE", 46) +
    `<text x="800" y="452" fill="${C.slate}" font-size="20" ${font} text-anchor="middle" letter-spacing="5">BRAKES · SUSPENSION · TYRES · SERVICING</text>` +
    // Office: door and window
    rect(186, 520, 236, 300, C.slate) + rect(200, 540, 96, 280, C.glass) + rect(310, 540, 98, 170, C.glass) +
    rect(220, 600, 56, 30, C.teal) + `<text x="248" y="621" fill="#FFFFFF" font-size="16" ${font} text-anchor="middle">OPEN</text>` +
    rect(284, 680, 6, 60, C.light) +
    // Three bays: the first open to the workshop, two closed roller doors
    [470, 800, 1130].map((x, i) => rect(x - 12, 470, 324, 350, C.slate) + (i === 0
      ? rect(x, 482, 300, 338, C.dark) + rect(x + 40, 560, 16, 260, C.teal) + rect(x + 244, 560, 16, 260, C.teal) + car(x + 14, 640, C.grey, 0.5)
      : rect(x, 482, 300, 338, C.wall2) + range(15).map((k) => rect(x, 500 + k * 22, 300, 3, C.edge)).join("")) +
      rect(x - 30, 750, 18, 70, C.amber) + rect(x - 30, 772, 18, 12, C.ink)).join("") +
    rect(1418, 750, 18, 70, C.amber) + rect(1418, 772, 18, 12, C.ink) +
    // Forecourt markings and a customer's car waiting
    [560, 890, 1220].map((x) => `<path d="M${x} 830L${x - 40} 930" stroke="${C.light}" stroke-width="6"/>`).join("") +
    shadow(1240, 925, 290, 14) + car(970, 760, C.teal, 1)),
  "kestrel-brakes.svg": scene(
    room(C.wall, C.floor, 860) + shadow(760, 880, 330, 24) +
    circle(760, 500, 330, C.metal) + circle(760, 500, 318, C.edge) +
    range(6).map((k) => `<circle cx="760" cy="500" r="${200 + k * 20}" fill="none" stroke="${C.metal}" stroke-width="2" opacity=".6"/>`).join("") +
    [215, 255, 295].map((r, ring) => range(18).map((i) => { const [x, y] = polar(760, 500, r, i * 20 + ring * 7); return circle(x, y, 9, C.steel); }).join("")).join("") +
    circle(760, 500, 180, C.grey) + circle(760, 500, 130, C.steel) + circle(760, 500, 48, C.slate) +
    range(5).map((i) => { const [x, y] = polar(760, 500, 92, i * 72 - 90); return circle(x, y, 18, "#D6DCDF") + circle(x, y, 8, C.grey); }).join("") +
    // Calliper on the right of the disc
    `<g transform="rotate(-20 760 500)">${rect(1010, 330, 170, 300, C.teal, ' rx="44"')}${rect(1036, 372, 46, 216, C.tealDark, ' rx="14"')}` +
    `${circle(1128, 372, 14, C.slate)}${circle(1128, 588, 14, C.slate)}${rect(1100, 470, 60, 20, C.light, ' rx="6"')}</g>`),
  "kestrel-suspension.svg": scene(
    room(C.wall, C.floor, 900) + shadow(800, 915, 220, 18) +
    rect(680, 110, 240, 54, C.slate, ' rx="14"') + circle(720, 137, 10, C.grey) + circle(880, 137, 10, C.grey) +
    `<ellipse cx="800" cy="205" rx="160" ry="28" fill="${C.grey}"/>` +
    range(7).map((k) => { const y = 225 + k * 60; return `<path d="M960 ${y}Q800 ${y - 40} 640 ${y + 30}" fill="none" stroke="${C.tealDark}" stroke-width="28" stroke-linecap="round"/>`; }).join("") +
    rect(788, 160, 24, 290, C.edge) + rect(742, 430, 116, 400, C.ink, ' rx="20"') + rect(742, 470, 116, 10, C.dark) +
    `<ellipse cx="800" cy="665" rx="160" ry="28" fill="${C.grey}"/>` +
    range(7).map((k) => { const y = 255 + k * 60; return `<path d="M640 ${y}Q800 ${y + 70} 960 ${y + 30}" fill="none" stroke="${C.teal}" stroke-width="28" stroke-linecap="round"/>`; }).join("") +
    `<path d="M752 820H848V880L900 900V940H700V900L752 880Z" fill="${C.slate}"/>` + circle(760, 915, 12, C.grey) + circle(840, 915, 12, C.grey)),
  "kestrel-tyres.svg": scene(
    room(C.wall, C.floor, 880) +
    rect(110, 160, 420, 40, C.slate) + rect(110, 200, 20, 300, C.slate) + rect(510, 200, 20, 300, C.slate) +
    range(3).map((i) => `<ellipse cx="${200 + i * 120}" cy="300" rx="52" ry="100" fill="${C.ink}"/><ellipse cx="${200 + i * 120}" cy="300" rx="22" ry="52" fill="${C.wall}"/>`).join("") +
    shadow(1080, 900, 300, 20) + wheel(1080, 610, 290) +
    shadow(640, 905, 230, 16) + wheel(640, 680, 225)),
  "kestrel-service-bays.svg": scene(
    room(C.wall, C.floor, 800) + rect(0, 560, W, 226, C.wall2) +
    [180, 620, 1060].map((x) => rect(x, 120, 360, 130, C.glass) + rect(x + 176, 120, 8, 130, C.slate)).join("") +
    rect(0, 870, W, 10, C.amber) +
    // Pegboard with tools
    rect(60, 360, 230, 170, C.light) + [90, 140, 190, 240].map((x, i) => `<path d="M${x} 380V${470 + (i % 2) * 30}" stroke="${C.grey}" stroke-width="12" stroke-linecap="round"/>`).join("") +
    // Two-post lift with a car raised
    [330, 1222].map((x) => rect(x, 300, 48, 500, C.teal) + rect(x - 20, 790, 88, 16, C.slate)).join("") +
    rect(378, 528, 130, 12, C.slate) + rect(1092, 528, 130, 12, C.slate) +
    car(449, 360, C.slate, 1.3) +
    // Tool chest
    rect(1330, 540, 200, 260, C.red, ' rx="8"') + range(5).map((k) => rect(1344, 556 + k * 46, 172, 36, C.redDark, ' rx="4"') + rect(1404, 570 + k * 46, 52, 8, C.light, ' rx="4"')).join("") +
    circle(1360, 812, 10, C.ink) + circle(1500, 812, 10, C.ink)),
  "kestrel-under-bonnet.svg": scene(
    room(C.wall, C.floor, 860) + shadow(800, 880, 460, 22) +
    `<path d="M430 360L1170 360L1120 160Q800 120 480 160Z" fill="${C.teal}"/>` + `<path d="M470 340L1130 340" stroke="${C.tealDark}" stroke-width="10"/>` +
    rect(780, 180, 40, 180, C.edge) +
    `<path d="M380 380H1220L1250 620Q1250 680 1190 690H410Q350 680 350 620Z" fill="${C.teal}"/>` +
    rect(440, 380, 720, 150, C.dark) + rect(560, 400, 300, 110, C.grey, ' rx="10"') + rect(580, 410, 260, 30, C.steel, ' rx="6"') +
    rect(900, 410, 160, 90, C.ink, ' rx="8"') + rect(920, 396, 26, 16, C.red) + rect(1014, 396, 26, 16, C.slate) +
    circle(500, 440, 18, C.amber) + circle(500, 490, 14, C.amber) + rect(1080, 420, 60, 80, C.slate, ' rx="10"') +
    rect(560, 560, 480, 80, C.ink, ' rx="10"') + range(5).map((k) => rect(580, 574 + k * 12, 440, 4, C.slate)).join("") +
    `<path d="M380 560H520L540 620H390Z" fill="${C.light}"/><path d="M1220 560H1080L1060 620H1210Z" fill="${C.light}"/>` +
    rect(700, 650, 200, 40, C.light, ' rx="4"') +
    rect(400, 690, 120, 130, C.ink, ' rx="16"') + rect(1080, 690, 120, 130, C.ink, ' rx="16"')),
  "kestrel-front-desk.svg": scene(
    room(C.wall, C.wood, 820) +
    sign(600, 160, 400, 76, "RECEPTION", 34, C.teal) +
    // Key cabinet
    rect(240, 300, 240, 220, C.light) + rect(240, 300, 240, 220, "none", ` stroke="${C.edge}" stroke-width="6"`) +
    range(12).map((i) => { const x = 270 + (i % 4) * 56, y = 330 + Math.floor(i / 4) * 64; return circle(x + 10, y, 5, C.grey) + rect(x, y + 10, 20, 30, [C.amber, C.teal, C.light, C.red][i % 4], ` stroke="${C.edge}" stroke-width="2"`); }).join("") +
    // Notice board
    rect(1140, 300, 260, 200, C.wood) + [[1160, 320, C.light], [1260, 330, C.amber], [1180, 410, C.light], [1290, 420, C.light]].map(([x, y, f]) => rect(x, y, 80, 60, f)).join("") +
    // Counter with screen and bell
    rect(300, 560, 1000, 30, C.wood) + rect(320, 590, 960, 230, C.slate) + rect(320, 590, 960, 16, C.ink, ' opacity=".25"') +
    rect(900, 390, 230, 150, C.ink, ' rx="8"') + rect(912, 402, 206, 126, C.dark) + rect(1000, 540, 30, 20, C.ink) +
    `<path d="M520 560A44 44 0 0 1 608 560Z" fill="${C.grey}"/>` + rect(510, 556, 108, 8, C.slate) + circle(564, 510, 7, C.grey) +
    plant(1400, 740)),
  "kestrel-entrance.svg": scene(
    rect(0, 0, W, 860, C.render) + rect(0, 860, W, 140, C.wall2) + rect(0, 856, W, 8, C.edge) +
    sign(560, 120, 480, 80, "KESTREL GARAGE", 36) +
    rect(600, 240, 400, 620, C.slate) + rect(620, 260, 360, 600, C.glass) +
    `<path d="M660 300L760 300L700 500Z" fill="${C.light}" opacity=".35"/>` + rect(940, 520, 14, 140, C.light, ' rx="6"') +
    rect(680, 380, 220, 200, C.light) + `<text x="790" y="420" fill="${C.ink}" font-size="20" ${font} text-anchor="middle">OPENING HOURS</text>` +
    range(4).map((k) => rect(706, 446 + k * 30, 168, 8, C.grey)).join("") +
    rect(560, 860, 480, 24, C.slate) +
    rect(160, 300, 300, 360, C.slate) + rect(176, 316, 268, 328, C.glass) + range(10).map((k) => rect(176, 316 + k * 22, 268, 10, C.light, ' opacity=".8"')).join("") +
    rect(1140, 300, 300, 360, C.slate) + rect(1156, 316, 268, 328, C.glass) +
    plant(500, 790) + plant(1100, 790)),
  "kestrel-waiting-room.svg": scene(
    room(C.wall, C.wood, 800) +
    rect(1020, 160, 420, 360, C.slate) + rect(1036, 176, 388, 328, C.sky) + rect(1036, 404, 388, 100, C.hedge) + rect(1226, 176, 8, 328, C.slate) +
    circle(640, 220, 60, C.light) + `<circle cx="640" cy="220" r="60" fill="none" stroke="${C.slate}" stroke-width="8"/><path d="M640 220V180M640 220L668 236" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>` +
    // Drinks counter
    rect(100, 520, 360, 280, C.wall2) + rect(90, 508, 380, 16, C.slate) + rect(170, 380, 120, 128, C.ink, ' rx="10"') + rect(200, 460, 60, 30, C.dark) +
    rect(320, 470, 40, 38, C.light, ' rx="6"') + rect(372, 470, 40, 38, C.light, ' rx="6"') +
    // Two chairs and a low table
    [540, 1080].map((x) => rect(x, 520, 220, 180, C.teal, ' rx="18"') + rect(x, 650, 240, 70, C.tealDark, ' rx="18"') + rect(x + 16, 720, 14, 80, C.slate) + rect(x + 210, 720, 14, 80, C.slate)).join("") +
    rect(820, 640, 220, 24, C.slate) + rect(840, 664, 14, 136, C.slate) + rect(1006, 664, 14, 136, C.slate) +
    rect(850, 618, 90, 22, C.light) + rect(860, 600, 80, 18, C.amber) + rect(964, 598, 38, 42, C.light, ' rx="6"') +
    `<path d="M974 584q-8-14 0-26M992 584q-8-14 0-26" fill="none" stroke="${C.grey}" stroke-width="4" stroke-linecap="round"/>`),
};
const brand = {
  "kestrel-badge.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' +
    '<circle cx="80" cy="80" r="76" fill="#1F2328" stroke="#14B8A6" stroke-width="6"/>' +
    '<path d="M40 92c18-4 30-14 40-34 6 16 18 26 40 30-20 2-32 8-40 24-8-14-20-20-40-20z" fill="#2DD4BF"/>' +
    '<text x="80" y="134" fill="#E8ECEF" font-family="Manrope, Inter, Arial, sans-serif" font-size="15" font-weight="800" text-anchor="middle" letter-spacing="3">KESTREL</text></svg>\n',
  "northlight-mark.svg": '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><path d="M16 2 19 13 30 16 19 19 16 30 13 19 2 16 13 13Z" fill="#14B8A6"/></svg>\n',
};

mkdirSync(join(root, "assets/img"), { recursive: true });
mkdirSync(join(root, "assets/brand"), { recursive: true });
const record = (folder, file, svg) => {
  writeFileSync(join(root, "assets", folder, file), svg);
  return { file: `${folder}/${file}`, bytes: Buffer.byteLength(svg), sha256: createHash("sha256").update(svg).digest("hex") };
};
const manifest = {
  note: "Generated placeholder illustrations for a fictional business. Regenerate with node scripts/make-placeholders.mjs.",
  images: Object.entries(images).map(([file, svg]) => record("img", file, svg)),
  brand: Object.entries(brand).map(([file, svg]) => record("brand", file, svg)),
};
writeFileSync(join(root, "assets/media.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`wrote ${manifest.images.length} images and ${manifest.brand.length} brand files`);
