// 그림 부품: 캐릭터와 소품. 모든 함수는 SVG 문자열을 돌려준다.
export const INK = "#2b2a36";
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const pr = (t, a, d = 0.45) => clamp((t - a) / d);
export const out = p => 1 - Math.pow(1 - p, 3);
export const back = p => p <= 0 ? 0 : p >= 1 ? 1 : 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
export const io = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
export const g = (x, y, s, inner, o = 1, r = 0) => s <= 0.001 || o <= 0.001 ? "" :
  `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${r.toFixed(2)}) scale(${typeof s === "number" ? s.toFixed(4) : s})" opacity="${o.toFixed(3)}">${inner}</g>`;
export const pop = (t, at, x, y, inner, s = 1, r = 0) => g(x, y, s * back(pr(t, at, .42)), inner, clamp((t - at) * 8), r);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function T(x, y, str, size, o = {}) {
  const L = String(str).split("\n"), lh = (o.lh || 1.25) * size, y0 = y - (L.length - 1) * lh / 2 + size * .35;
  return `<text text-anchor="${o.a || "middle"}" font-family="${o.f || "Jua"}" font-weight="${o.w || 400}" font-size="${size}" fill="${o.c || INK}"${o.st ? ` stroke="${o.st}" stroke-width="${o.sw || 10}" stroke-linejoin="round" paint-order="stroke"` : ""}>` +
    L.map((l, i) => `<tspan x="${x}" y="${(y0 + i * lh).toFixed(1)}">${hl(l, o.hc)}</tspan>`).join("") + `</text>`;
}
// *강조* 표기를 색으로 바꾼다
const hl = (l, c) => l.split("*").map((s, i) => i % 2 ? `<tspan fill="${c || "#e4572e"}">${esc(s)}</tspan>` : esc(s)).join("");
// 글자 폭: 실제 글꼴로 잰다
const cx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d"), wc = new Map();
export const wOf = (s, size, f = "Jua") => { const k = f + s; if (!wc.has(k)) { cx.font = (f === "Jua" ? "" : "800 ") + `100px ${f}`; wc.set(k, Math.max(...String(s).replace(/\*/g, "").split("\n").map(l => cx.measureText(l).width)) / 100); } return wc.get(k) * size; };
const P = (d, f = "none", sw = 7, st = INK, x = "") => `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const R = (x, y, w, h, r, f, sw = 7, st = INK) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${st}" stroke-width="${sw}"/>`;
const C = (x, y, r, f, sw = 7, st = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${st}" stroke-width="${sw}"/>`;
const E = (x, y, rx, ry, f, sw = 0, st = INK) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${st}" stroke-width="${sw}"/>`;
export { P, R, C, E };

// ───────── 캐릭터 '몽돌': 조약돌 모양 머리 + 앞머리 + 목폴라
export const CAST = {
  main: { hair: "#3b3350", top: "#3f7d8c", pants: "#4a4560", style: "tuft" },
  a: { hair: "#a4552f", top: "#e9a23b", pants: "#5b4a42", style: "bob" },
  b: { hair: "#2f3a3a", top: "#c8553d", pants: "#39465c", style: "side" },
  c: { hair: "#6d5a8c", top: "#7ca05a", pants: "#4d4d57", style: "bun" },
  gray: { hair: "#8d8b96", top: "#b4b2bd", pants: "#908e9a", style: "side", skin: "#e4e2e8" },
};
const SK = "#ffe9d2";
const hairs = {
  tuft: f => P("M-118,2C-112,-78 -58,-128 0,-128C58,-128 112,-78 118,2C104,-34 84,-46 62,-22C46,-58 10,-60 -8,-26C-30,-58 -62,-52 -74,-20C-88,-40 -106,-34 -118,2Z", f) + P("M-8,-126C-22,-156 2,-176 20,-168C10,-156 14,-142 12,-126", f),
  bob: f => P("M-118,2C-112,-78 -58,-128 0,-128C58,-128 112,-78 118,2C96,-50 40,-62 -20,-50C-60,-42 -96,-26 -118,2Z", f),
  side: f => P("M-120,-2C-112,-82 -56,-130 6,-128C66,-126 114,-76 119,2C108,-22 96,-40 74,-50C30,-28 -50,-28 -84,-58C-100,-46 -112,-26 -120,-2Z", f),
  bun: f => C(0, -150, 36, f) + P("M-118,2C-112,-78 -58,-128 0,-128C58,-128 112,-78 118,2C100,-44 60,-66 0,-66C-60,-66 -100,-44 -118,2Z", f),
};
export function head(o, t) {
  const c = { ...CAST[o.c || "main"] }, m = o.mood || "calm", sk = c.skin || SK, lx = (o.look || 0) * 12, ly = (o.lookY || 0) * 9;
  const ph = (o.seed || 0) * 1.7, bl = ((t + ph) % 3.4) < .13 ? .12 : 1;
  const eye = s => {
    const x = s * 44 + lx, y = 18 + ly;
    if (m === "happy") return P(`M${x - 15},${y + 5}Q${x},${y - 15} ${x + 15},${y + 5}`, "none", 7);
    if (m === "sleep" || m === "peace") return P(`M${x - 15},${y - 2}Q${x},${y + 12} ${x + 15},${y - 2}`, "none", 7);
    if (m === "surprise") return C(x, y, 17, "#fff", 5) + E(x, y, 7, 7, INK);
    if (m === "tired") return E(x, y + 2, 10, 9 * bl, INK) + P(`M${x - 18},${y - 6}L${x + 18},${y - 6}`, "none", 7) + P(`M${x - 12},${y + 20}Q${x},${y + 26} ${x + 12},${y + 20}`, "none", 4, "#b08f86");
    return E(x, y, 10, 13 * bl, INK) + (bl > .5 ? E(x + 3, y - 5, 3.2, 3.2, "#fff") : "");
  };
  const bw = { calm: [0, 0], sad: [-9, 7], worry: [-11, 8], angry: [10, -6], surprise: [0, -14], tired: [-4, 4], happy: [0, -6], smile: [0, -4], flat: [0, 0], shy: [-5, 3], sleep: [0, 0], peace: [0, -2] }[m] || [0, 0];
  const brow = s => P(`M${s * 62 + lx},${-20 + bw[1] * 1 + ly}L${s * 28 + lx},${-20 + bw[0] + ly}`, "none", 7);
  const mo = {
    calm: P("M-14,62Q0,68 14,62"), smile: P("M-20,56Q0,78 20,56"), happy: P("M-26,52Q0,60 26,52Q20,88 0,88Q-20,88 -26,52Z", "#c5473f", 6),
    sad: P("M-20,72Q0,54 20,72"), worry: P("M-22,66Q-11,56 0,66T22,66"), angry: P("M-18,70Q0,56 18,70"), surprise: E(0, 68, 12, 16, "#8c3a37", 6),
    tired: P("M-14,68L14,68"), flat: P("M-16,64L16,64"), shy: P("M-12,62Q-4,70 2,62Q8,70 14,62"), sleep: E(0, 66, 8, 7, "#8c3a37", 5), peace: P("M-16,58Q0,74 16,58"),
  }[m] || "";
  const ck = ["happy", "smile", "shy", "peace"].includes(m) ? .85 : .35;
  const H = hairs[c.style];
  return (c.style === "bob" ? P("M-124,0C-136,60 -128,118 -96,126C-60,132 60,132 96,126C128,118 136,60 124,0C100,-110 -100,-110 -124,0Z", c.hair) : "") +
    P("M0,-118C72,-118 126,-32 124,36C122,92 78,108 0,108C-78,108 -122,92 -124,36C-126,-32 -72,-118 0,-118Z", sk) +
    E(-74 + lx * .5, 48, 20, 12, `rgba(238,120,100,${ck * .55})`) + E(74 + lx * .5, 48, 20, 12, `rgba(238,120,100,${ck * .55})`) +
    eye(-1) + eye(1) + brow(-1) + brow(1) + `<g transform="translate(${lx * .9} ${ly * .5})">${mo}</g>` + H(c.hair) +
    (o.sweat ? P(`M104,${-52 + (t * 30 % 26)}q-16,26 0,32q16,-6 0,-32Z`, "#9ed4e6", 5) : "") + (o.mask ? maskArt(o.mask) : "");
}
const maskArt = p => `<g transform="translate(${(1 - p) * 210} ${(1 - p) * 70}) rotate(${(1 - p) * 24})" >` + P("M0,-62C66,-62 112,-30 110,30C106,86 62,100 0,100C-62,100 -106,86 -110,30C-112,-30 -66,-62 0,-62Z", "#fff") + P("M-58,14Q-42,-4 -26,14") + P("M26,14Q42,-4 58,14") + P("M-34,46Q0,86 34,46Z", "#f2c14e") + `</g>`;
const POSE = {
  idle: [[-112, -140], [112, -140]], phone: [[-34, -205], [38, -205]], think: [[-20, -165], [46, -292]], shrug: [[-176, -246], [176, -246]],
  hug: [[58, -182], [-58, -198]], wave: [[-112, -140], [172, -388]], cheer: [[-158, -436], [158, -436]], point: [[-112, -140], [220, -286]],
  cover: [[-62, -372], [62, -372]], carry: [[-132, -506], [132, -506]], hips: [[-92, -158], [92, -158]], give: [[120, -210], [190, -226]], heart: [[6, -228], [30, -212]], down: [[-96, -118], [96, -118]],
};
export function buddy(o, t) {
  const c = { ...CAST[o.c || "main"] }, sk = c.skin || SK, sd = o.seed || 0, br = Math.sin(t * 2.1 + sd * 2) * 4, po = POSE[o.pose || "idle"];
  const wob = Math.sin(t * 1.3 + sd) * 1.2;
  const hand = (i) => { let [x, y] = po[i]; if (o.pose === "wave" && i) { x += Math.sin(t * 9) * 26; } if (o.pose === "cheer") y += Math.sin(t * 7 + i) * 14; if (o.pose === "idle") x += Math.sin(t * 1.6 + i * 2 + sd) * 5; return [x, y + br * .6]; };
  const arm = i => {
    const s = i ? 1 : -1, [hx, hy] = hand(i), sx = s * 66, sy = -254 + br * .5, mx = (sx + hx) / 2 + s * (Math.abs(hx) < 70 ? 74 : 22), my = (sy + hy) / 2 + (hy < -330 ? 20 : 30);
    const d = `M${sx},${sy}Q${mx.toFixed(1)},${my.toFixed(1)} ${hx.toFixed(1)},${hy.toFixed(1)}`;
    return P(d, "none", 50) + P(d, "none", 36, c.top) + C(hx, hy, 20, sk, 6);
  };
  const front = ["phone", "think", "hug", "cover", "give", "heart"].includes(o.pose);
  const legs = P("M-36,-118L-38,-18", "none", 54) + P("M36,-118L38,-18", "none", 54) + P("M-36,-118L-38,-18", "none", 40, c.pants) + P("M36,-118L38,-18", "none", 40, c.pants) + P("M-72,0C-72,-28 -18,-30 -16,0Z", "#fff", 6) + P("M16,0C18,-30 72,-28 72,0Z", "#fff", 6);
  const body = P(`M-64,${-282 + br}C-92,-270 -96,-150 -90,-102C-60,-88 60,-88 90,-102C96,-150 92,-270 64,${-282 + br}Z`, c.top) + R(-50, -306 + br, 100, 34, 15, c.top, 6) + P("M-82,-122Q0,-106 82,-122", "none", 4, "rgba(0,0,0,.22)");
  const hd = `<g transform="translate(0 ${(-404 + br).toFixed(2)}) rotate(${(wob + (o.tilt || 0)).toFixed(2)})">${head(o, t)}</g>`;
  const ph = o.pose === "phone" ? g(0, -222 + br * .6, 1, R(-32, -56, 64, 104, 12, "#39384a", 6) + R(-23, -44, 46, 78, 5, "#bfe6ee", 0)) : "";
  const arms = arm(0) + arm(1);
  return E(0, 4, 118, 15, "rgba(40,35,60,.13)") + legs + (front ? body + hd + (o.pose === "phone" ? ph + arms : arms) : arms + body + hd);
}
export const who = (t, at, x, y, o, s = 1) => g(x, y, `${(o.flip ? -1 : 1) * s} ${s * lerp(.7, 1, back(pr(t, at, .4)))}`, buddy(o, t), clamp((t - at) * 9 + (at <= 0 ? 1 : 0)));

// ───────── 소품
export function bubble(text, o = {}) {
  const sz = o.size || 44, w = o.w || wOf(text, sz) + 76, n = String(text).split("\n").length, h = n * sz * 1.25 + 46, s = o.tail ?? -1;
  return o.think ? P(cloudPath(w + 50, h + 46), o.fill || "#fff") + C(s * w * .32, h / 2 + 46, 15, o.fill || "#fff", 6) + C(s * w * .32 + s * 24, h / 2 + 78, 9, o.fill || "#fff", 5) + T(0, 0, text, sz, { hc: o.hc }) :
    P(`M${-w / 2 + 30},${-h / 2}H${w / 2 - 30}Q${w / 2},${-h / 2} ${w / 2},${-h / 2 + 30}V${h / 2 - 30}Q${w / 2},${h / 2} ${w / 2 - 30},${h / 2}H${s * w * .2 + 26}L${s * w * .32},${h / 2 + 42}L${s * w * .2 - 20},${h / 2}H${-w / 2 + 30}Q${-w / 2},${h / 2} ${-w / 2},${h / 2 - 30}V${-h / 2 + 30}Q${-w / 2},${-h / 2} ${-w / 2 + 30},${-h / 2}Z`, o.fill || "#fff") + T(0, 0, text, sz, { c: o.tc, hc: o.hc });
}
const cloudPath = (w, h) => { const a = w / 2, b = h / 2; return `M${-a * .7},${b * .8}C${-a * 1.15},${b * .8} ${-a * 1.15},${-b * .2} ${-a * .8},${-b * .35}C${-a * .8},${-b * 1.1} ${-a * .25},${-b * 1.2} ${-a * .1},${-b * .8}C${a * .1},${-b * 1.25} ${a * .7},${-b * 1.1} ${a * .72},${-b * .45}C${a * 1.15},${-b * .35} ${a * 1.15},${b * .75} ${a * .7},${b * .8}C${a * .5},${b * 1.1} ${-a * .5},${b * 1.1} ${-a * .7},${b * .8}Z`; };
export const scribble = (t, r = 90, c = INK) => { let d = "", a = Math.floor(t * 8); for (let i = 0; i < 46; i++) { const q = i * 2.4 + a * .7, k = r * (.35 + .65 * Math.abs(Math.sin(i * 12.9 + a))); d += `${i ? "L" : "M"}${(Math.cos(q) * k * 1.25).toFixed(0)},${(Math.sin(q) * k).toFixed(0)}`; } return P(d, "none", 4, c); };
export const box = (label, f, w = 0, o = {}) => { w = w || Math.max(230, wOf(label, 42) + 64); return R(-w / 2, -48, w, 96, 14, f) + P(`M${-w / 2 + 14},-26H${w / 2 - 14}`, "none", 3, "rgba(0,0,0,.16)") + T(0, 6, label, 42, { c: o.c }); };
export const cal = (n, unit, f = "#e4572e", p = 1) => R(-120, -120, 240, 250, 22, "#fff") + `<path d="M-120,-60V-98Q-120,-120 -98,-120H98Q120,-120 120,-98V-60Z" fill="${f}" stroke="${INK}" stroke-width="7"/>` + C(-60, -122, 9, "#fff", 6) + C(60, -122, 9, "#fff", 6) + g(0, 34, `1 ${p}`, T(0, -4, n, 116) + T(0, 70, unit, 32, { c: "#77748a" }));
export const clock = (h, r = 90) => C(0, 0, r, "#fff", 8) + [0, 1, 2, 3].map(i => g(0, 0, 1, P(`M0,${-r + 14}V${-r + 24}`, "none", 6), 1, i * 90)).join("") + g(0, 0, 1, P(`M0,6V${-r * .48}`, "none", 9), 1, h * 30) + g(0, 0, 1, P(`M0,8V${-r * .72}`, "none", 6, "#e4572e"), 1, h * 360) + C(0, 0, 7, INK, 0);
export const battery = (p, t = 0) => { const c = p > .5 ? "#7ca05a" : p > .22 ? "#f2b33d" : "#e4572e"; return R(-170, -75, 320, 150, 26, "#fff", 9) + R(154, -32, 24, 64, 9, INK, 4) + `<rect x="-154" y="-59" width="${Math.max(0, 288 * p)}" height="118" rx="14" fill="${c}" opacity="${p < .22 ? .65 + .35 * Math.sin(t * 9) : 1}"/>` + T(-10, 0, Math.round(p * 100) + "%", 58); };
export const brain = (f = "#f3a6a0", t = 0) => P("M0,-92C-36,-122 -92,-100 -98,-56C-142,-40 -142,20 -108,38C-108,82 -52,98 0,76C52,98 108,82 108,38C142,20 142,-40 98,-56C92,-100 36,-122 0,-92Z", f) + P("M0,-92V76M-98,-56C-72,-62 -56,-44 -60,-26M-108,38C-84,42 -66,26 -70,8M98,-56C72,-62 56,-44 60,-26M108,38C84,42 66,26 70,8M-34,-70C-22,-54 -26,-36 -40,-30M34,-70C22,-54 26,-36 40,-30M-36,54C-24,42 -24,26 -38,18M36,54C24,42 24,26 38,18", "none", 5);
export const heart = (f = "#e4572e") => P("M0,62C-96,-4 -76,-78 -30,-74C-10,-72 0,-52 0,-44C0,-52 10,-72 30,-74C76,-78 96,-4 0,62Z", f);
export const check = p => R(-34, -34, 68, 68, 14, "#fff", 7) + (p > 0 ? `<path d="M-18,2L-4,18L22,-16" fill="none" stroke="#e4572e" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="80" stroke-dashoffset="${80 * (1 - p)}"/>` : "");
export const paper = (w, h) => R(-w / 2 + 12, -h / 2 + 14, w, h, 18, "rgba(40,35,60,.14)", 0) + R(-w / 2, -h / 2, w, h, 18, "#fffdf6");
export const note = (f = INK) => P("M-18,40V-40L34,-54V24", "none", 9, f) + E(-34, 42, 20, 15, f) + E(18, 27, 20, 15, f);
export const moon = P("M26,-62A66,66 0 1 0 60,26A54,54 0 1 1 26,-62Z", "#ffe08a");
export const stampX = P("M-60,-60L60,60M60,-60L-60,60", "none", 22, "#d8402f");
export const tshirt = (f, art) => P("M-70,-96L-34,-112Q0,-84 34,-112L70,-96L128,-44L92,-2L68,-22V112H-68V-22L-92,-2L-128,-44Z", f) + (art || "");
