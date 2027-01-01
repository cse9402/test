// 장면 연출 모음. 각 장면은 (p:대본값, t:장면 시작 후 초, d:장면 길이, L:문장별 시작 시각, th:색) → SVG
import * as K from "./parts.js";
const { T, g, pop, who, pr, out, back, io, lerp, clamp, P, R, C, E, INK } = K;
const FL = 872;                                   // 바닥선
const at = (L, i, d) => i == null ? 0 : i < L.length ? L[i] : Math.min(d - .6, L[L.length - 1] + (i - L.length + 1) * .7);
const pickBy = (v, L, t) => { if (!Array.isArray(v)) return v; let k = 0; L.forEach((s, i) => { if (t >= s) k = i; }); return v[Math.min(k, v.length - 1)]; };
const floor = (c) => `<rect x="-100" y="${FL - 40}" width="2120" height="400" fill="${c}"/>`;
const dk = c => { const v = parseInt(String(c).slice(1), 16); return (v >> 16) * .299 + (v >> 8 & 255) * .587 + (v & 255) * .114 < 150 ? { c: "#fff" } : {}; };
const label = (x, y, s, size, fill, t, a, tc = "#fff") => { const w = K.wOf(s, size) + 60, h = String(s).split("\n").length * size * 1.25 + 26; return pop(t, a, x, y, R(-w / 2, -h / 2, w, h, 18, fill) + T(0, 0, s, size, { c: tc }), 1, 0); };

// 배경
const BG = {
  plain: (th) => `<rect width="1920" height="1080" fill="${th.bg}"/>` + floor(th.floor),
  tint: (th) => `<rect width="1920" height="1080" fill="${th.soft}"/>` + floor(th.soft2),
  night: (th, t) => `<rect width="1920" height="1080" fill="#3b3f6e"/>` + Array.from({ length: 26 }, (_, i) => E((i * 397) % 1900 + 10, (i * 211) % 520 + 30, 3 + i % 3, 3 + i % 3, `rgba(255,240,200,${.35 + .35 * Math.sin(t * 1.4 + i)})`)).join("") + g(1640, 190, 1.25, K.moon) + floor("#2e3158"),
  room: (th) => `<rect width="1920" height="1080" fill="${th.soft}"/>` + R(1380, 130, 330, 290, 14, "#cfe6ea") + P("M1545,130V420M1380,275H1710", "none", 7) + P("M1360,110C1400,220 1380,350 1350,440H1300V110Z", th.a2, 6) + P("M1730,110C1690,220 1710,350 1740,440H1790V110Z", th.a2, 6) + R(60, 120, 220, 170, 10, "#fff") + P("M75,275L140,195L190,240L225,205L265,275Z", th.a1, 5) + floor(th.floor) + P(`M-20,${FL - 40}H1940`, "none", 7),
  office: (th) => `<rect width="1920" height="1080" fill="#dfe6ea"/>` + [0, 1, 2, 3].map(i => R(120 + i * 460, 110, 330, 220, 10, "#f6f9fa", 6, "#9fb0b8") + P(`M${285 + i * 460},110V330`, "none", 5, "#9fb0b8")).join("") + floor("#c3cdd3") + P(`M-20,${FL - 40}H1940`, "none", 6, "#8b9aa2"),
  dark: () => `<rect width="1920" height="1080" fill="#23222f"/>` + floor("#1c1b27"),
  spot: (th, t) => `<rect width="1920" height="1080" fill="#23222f"/>` + `<path d="M${870 + Math.sin(t) * 6},-20L560,${FL + 10}H1360L${1050 + Math.sin(t) * 6},-20Z" fill="rgba(255,236,180,.22)"/>` + E(960, FL + 6, 400, 52, "rgba(255,236,180,.34)"),
  warm: () => `<rect width="1920" height="1080" fill="#ffe3b8"/>` + C(960, 470, 560, "#ffd28f", 0) + C(960, 470, 400, "#ffc26a", 0) + floor("#f3b875"),
  rain: (th, t) => `<rect width="1920" height="1080" fill="#8fa3b0"/>` + Array.from({ length: 46 }, (_, i) => { const y = ((i * 173 + t * 900) % 1150) - 60, x = (i * 263) % 1960; return `<path d="M${x},${y}l-10,44" stroke="rgba(255,255,255,.5)" stroke-width="5" stroke-linecap="round"/>`; }).join("") + floor("#74889a"),
};
// 작은 소품 이름표
const PROP = {
  phone: (q) => R(-70, -130, 140, 260, 26, "#39384a", 8) + R(-56, -108, 112, 204, 8, "#bfe6ee", 0) + (q.text ? T(0, -6, q.text, 34) : ""),
  clock: (q, t) => K.clock((q.h || 11) + t * (q.v ?? .25), 92), moon: () => K.moon, brain: (q, t) => g(0, 0, 1 + .03 * Math.sin(t * 5), K.brain()), heart: (q, t) => g(0, 0, 1 + .07 * Math.sin(t * 6), K.heart(q.f)),
  note: (q, t) => g(0, Math.sin(t * 4) * 8, 1, K.note(q.f || INK)), scribble: (q, t) => K.scribble(t, 96, q.f || INK), battery: (q, t) => K.battery(q.v ?? .2, t), cal: q => K.cal(q.n, q.u || "일"), x: () => K.stampX, mail: () => R(-100, -68, 200, 136, 14, "#fff") + P("M-96,-60L0,18L96,-60"),
  cake: () => R(-90, -20, 180, 90, 16, "#f7c6c0") + P("M-90,10Q-60,40 -30,10T30,10T90,10", "none", 7, "#fff") + P("M0,-22V-62", "none", 10, "#e4572e") + E(0, -76, 9, 14, "#f2b33d", 5), cup: () => P("M-50,-46H50L40,56H-40Z", "#fff") + P("M50,-26C92,-30 92,26 44,22"), bulb: (q, t) => C(0, -20, 58, t % 1.2 < 1 ? "#ffe08a" : "#fff3c9") + R(-26, 36, 52, 40, 8, "#b8b6c2"), q: () => T(0, 0, "?", 190, { c: "#e4572e", st: INK, sw: 14 }), bang: () => T(0, 0, "!", 190, { c: "#e4572e", st: INK, sw: 14 }),
  trophy: () => P("M-56,-80H56V-24C56,30 -56,30 -56,-24Z", "#f2c14e") + P("M-56,-62C-104,-62 -96,0 -50,-6M56,-62C104,-62 96,0 50,-6") + R(-14, 18, 28, 42, 4, "#f2c14e") + R(-50, 58, 100, 26, 8, "#8b5a3c"), laptop: () => R(-130, -100, 260, 168, 14, "#39384a") + R(-114, -84, 228, 136, 6, "#bfe6ee", 0) + P("M-170,70H170L150,92H-150Z", "#b8b6c2"), door: () => R(-90, -190, 180, 380, 10, "#a86f45") + C(58, 10, 11, "#f2c14e", 5), box: q => K.box(q.text || "", q.f || "#f2b33d"), rock: () => P("M-130,80C-160,0 -90,-90 0,-96C90,-100 150,-10 134,80Z", "#9a97a6") + P("M-60,-30L-20,0M30,-50L50,-10", "none", 6, "#77748a"),
  list: (q) => K.paper(230, 280) + [0, 1, 2, 3].map(i => R(-86, -104 + i * 58, 30, 30, 6, "#fff", 5) + P(`M-40,${-88 + i * 58}H80`, "none", 8, "#b8b6c2")).join(""), tshirt: (q) => K.tshirt("#f7f3ea", C(0, 8, 44, "#ffe3c4", 5) + P("M-44,0C-40,-54 40,-54 44,0C20,-20 -20,-20 -44,0Z", "#8a5a33", 5) + E(-15, 8, 5, 6, INK) + E(15, 8, 5, 6, INK) + P("M-16,26Q0,40 16,26", "none", 5)),
  jam: (q) => P("M-46,-50H46C62,-30 62,58 44,66H-44C-62,58 -62,-30 -46,-50Z", q.f || "#d9573a") + R(-50, -76, 100, 30, 8, "#f2c14e") + R(-36, -18, 72, 46, 8, "#fff", 5), camera: () => R(-100, -60, 200, 140, 22, "#fff") + C(0, 12, 46, "#39384a") + C(0, 12, 24, "#7fb7c9", 5) + R(-76, -84, 56, 28, 8, "#e4572e") + R(52, -40, 30, 20, 5, "#f2c14e", 5),
  book: (q) => R(-84, -110, 168, 220, 12, q.f || "#3f7d8c") + P("M-60,-110V110", "none", 5) + R(-36, -66, 96, 54, 6, "#fff", 5) + T(12, -39, q.text || "논문", 32), bag: () => R(-90, -44, 180, 124, 18, "#8b5a3c") + P("M-36,-44V-74H36V-44", "none", 9) + R(-14, 4, 28, 28, 5, "#f2c14e", 5), bed: () => "",
};
const props = (p, t, d, L) => (p.props || []).map(q => pop(t, at(L, q.at, d) + (q.dl || 0), q.x, q.y + Math.sin(t * 1.8 + q.x) * 4, PROP[q.k](q, t), q.s || 1, q.r || 0)).join("");

export const S = {
  // 1. 연기: 인물 여럿 + 말풍선 + 소품
  act: (p, t, d, L, th) => props({ props: (p.props || []).filter(q => q.back) }, t, d, L) + (p.who || [{}]).map((w, i) => {
    const x = w.x ?? (p.who?.length === 2 ? [620, 1300][i] : 960), a = at(L, w.at, d) - (w.at ? 0 : .3), o = { ...w, seed: i + (w.seed || 0), mood: pickBy(w.mood, L, t), pose: pickBy(w.pose, L, t) }; const s = w.s || 1.18;
    return who(t, a, x, w.y || FL, o, s);
  }).join("") + props({ props: (p.props || []).filter(q => !q.back) }, t, d, L) + (p.say_ || []).map(b => pop(t, at(L, b.at, d) + (b.dl || .15), b.x, b.y, K.bubble(b.t, { think: b.th, tail: b.tail, size: b.size, hc: th.a1 }))).join("") + (p.label ? label(960, 130, p.label, 58, th.a1, t, at(L, p.labelAt, d)) : ""),

  // 2. 휴대폰 대화창
  phone: (p, t, d, L, th) => {
    const up = out(pr(t, 0, .6)), x = p.x ?? 1240; let y = -250, s = "";
    (p.msgs || []).forEach((m, i) => {
      const a = at(L, m.at ?? i, d) + (m.dl || .1), w = Math.min(430, K.wOf(m.t, 40) + 52), n = m.t.split("\n").length, h = n * 50 + 30;
      s += pop(t, a, m.me ? 218 - w / 2 : -218 + w / 2, y + h / 2, R(-w / 2, -h / 2, w, h, 24, m.me ? "#ffe066" : "#fff", 5) + T(0, 0, m.t, 40)); y += h + 24;
      if (m.read) s += g(m.me ? 190 : -190, y - 4, 1, T(0, 0, m.read, 26, { c: "#6a7f8a" }), pr(t, a + .6)), y += 30;
    });
    const typ = p.typing != null && t > at(L, p.typing, d) ? g(-150, 290, 1, R(-66, -30, 132, 60, 28, "#fff", 5) + [0, 1, 2].map(i => C(-30 + i * 30, Math.sin(t * 8 - i) * 7, 8, "#9b98a8", 0)).join("")) : "";
    const ph = R(-270, -400, 540, 800, 62, "#39384a", 9) + R(-244, -346, 488, 700, 26, "#cfe3ea", 0) + `<path d="M-244,-320q0,-26 26,-26H218q26,0 26,26V-276H-244Z" fill="#b6d2dc"/>` + T(0, -311, p.title || "친구", 36) + s + typ;
    return (p.who ? who(t, -.3, p.who.x ?? 560, FL, { pose: "phone", look: .8, ...p.who, mood: pickBy(p.who.mood, L, t) }, 1.22) : "") + g(x, lerp(1200, 480, up) + Math.sin(t * 1.4) * 5, 1, ph, 1, 2) + (p.badge ? pop(t, at(L, p.badge.at, d), x + 262, 105, C(0, 0, 66, "#e4572e") + T(0, 0, Math.round(lerp(1, p.badge.n, io(pr(t, at(L, p.badge.at, d) + .2, 1.6)))), 66, { c: "#fff" })) : "") + (p.say_ || []).map(b => pop(t, at(L, b.at, d) + .15, b.x, b.y, K.bubble(b.t, { think: b.th, tail: b.tail }))).join("");
  },

  // 3. 쌓이는 상자 (부담이 얹힘)
  stack: (p, t, d, L, th) => {
    const n = p.items.length; let s = "", prg = 0; const cols = [th.a1, th.a2, "#f2b33d", "#7ca05a", "#8d78b8"];
    p.items.forEach((q, i) => { const a = at(L, (p.from ?? 1) + (p.each ? i : 0), d) + (p.each ? 0 : i * .75), k = pr(t, a, .4), y = 408 - i * 100; prg += k; const b = k < 1 ? k * k : 1; s += g(960 + Math.sin(t * 2.3 + i) * (2 + i * 2.2), lerp(-140, y, b), 1, K.box(q, cols[i % 5], 400 - i * 14, dk(cols[i % 5])), k > 0 ? 1 : 0, Math.sin(t * 2.3 + i * .6) * 1.3); });
    const sq = 1 - .05 * prg / n; return `<g transform="translate(0 ${(1 - sq) * 290})">${s}</g>` + g(960, FL, `${.74 + (1 - sq)} ${.74 * sq}`, K.buddy({ pose: "carry", mood: prg < 1 ? "calm" : prg < n - .5 ? "worry" : "tired", sweat: prg > 1.5, ...p.who }, t)) + (p.note ? label(p.nx || 1500, 430, p.note, 50, "#fff", t, at(L, p.noteAt ?? L.length - 1, d), INK) : "");
  },

  // 4. 좌우 비교
  split: (p, t, d, L, th) => {
    const k = out(pr(t, 0, .5)), side = (q, i) => {
      const cx = i ? 1440 : 480, a = at(L, q.at ?? i, d) - (i || q.at ? 0 : .1), on = pr(t, a, .35);
      return `<rect x="${i ? lerp(1920, 960, k) : lerp(-960, 0, k)}" width="960" height="1080" fill="${q.bg || (i ? th.soft2 : th.soft)}"/>` + g(0, 0, 1, E(cx, FL + 10, 330, 46, "rgba(40,35,60,.08)"), on) + who(t, a, cx + (q.dx ?? (q.say ? (i ? 70 : -70) : 0)), FL, { seed: i, ...q, mood: pickBy(q.mood, L, t) }, 1.1) + label(cx, 130, q.label, 54, i ? th.a1 : th.a2, t, a) + (q.say ? pop(t, a + .3, cx + (q.sx ?? (i ? -268 : 268)), 262, K.bubble(q.say, { tail: i ? .9 : -.9, think: q.th, size: 42 })) : "") + props(q, t, d, L);
    };
    return side(p.l, 0) + side(p.r, 1) + P(`M960,${lerp(1080, -20, k)}V1100`, "none", 10) + (p.vs ? pop(t, .5, 960, 480, C(0, 0, 62, "#fff") + T(0, 0, p.vs, 46)) : "");
  },

  // 5. 빙산
  iceberg: (p, t, d, L, th) => {
    const b = Math.sin(t * 1.3) * 7, wv = k => { let s = `M-40,${k}`; for (let x = -40; x < 2000; x += 120) s += `q30,${-16 + Math.sin(t * 2) * 5} 60,0t60,0`; return s + "V1200H-40Z"; };
    const a1 = at(L, p.at ?? 1, d), z = io(pr(t, a1 - .3, 1)), dy = lerp(170, 0, z);
    return `<rect width="1920" height="1080" fill="#dff0f5"/><g transform="translate(0 ${dy.toFixed(1)})"><path d="${wv(330)}" fill="#5fa8bd"/>` + g(960, 330 + b, 1, P("M-170,0L-120,-120L-40,-170L30,-210L90,-130L180,0Z", "#fff") + P("M-250,0L-330,140L-270,330L-90,470L110,480L290,330L350,150L250,0Z", "#cfeaf2") + P("M-330,140L-120,170L-90,470M350,150L120,190L110,480M-120,170L120,190", "none", 4, "#9ccbd8")) + `<path d="${wv(344)}" fill="rgba(70,150,178,.38)"/></g>` + label(1390, 210 + dy, p.top, 54, "#fff", t, .2, INK) + p.items.map((q, i) => pop(t, a1 + .2 + i * (p.gap || .8), 960 + [-60, 90, -40, 30][i], 420 + i * 105 + b, K.box(q, [th.a1, "#f2b33d", th.a2, "#8d78b8"][i], 0, dk([th.a1, "#f2b33d", th.a2, "#8d78b8"][i])))).join("");
  },

  // 6. 막대 비교(개념 그림 또는 실제 수치)
  bars: (p, t, d, L, th) => {
    const H = 480, by = 800, one = (q, i) => { const a = at(L, q.at ?? i, d), k = back(pr(t, a, .8)), h = H * q.v * k, x = i ? 1220 : 700; return R(x - 120, by - h, 240, Math.max(h, 2), 16, i ? th.a1 : th.a2) + (q.n ? g(x, by - h - 56, 1, T(0, 0, q.n, 76), pr(t, a + .3)) : "") + T(x, by + 50, q.label, 42); };
    return P("M420,800H1500") + one(p.a, 0) + one(p.b, 1) + (p.title ? label(960, 112, p.title, 50, "#fff", t, 0, INK) : "") + (p.note ? T(960, 198, p.note, 33, { c: "#6b687c" }) : "") + (p.gap ? g(1222, 470, 1, T(0, 0, p.gap, 56, { c: "#c93f1c", st: th.bg, sw: 14 }), pr(t, at(L, p.gapAt ?? L.length - 1, d) + .4)) : "") + (p.who ? who(t, .1, 1660, FL, { ...p.who, mood: pickBy(p.who.mood, L, t) }, .85) : "");
  },

  // 7. 악순환 고리
  loop: (p, t, d, L, th) => {
    const n = p.items.length, r = 300, cx = 960, cy = 480; let s = ""; const pos = i => { const q = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(q) * r * 1.55, cy + Math.sin(q) * r]; };
    const a = i => at(L, (p.from ?? 0), d) + .1 + i * (p.gap || 1.15), all = a(n);
    for (let i = 0; i < n; i++) { const k = pr(t, a(i) + .5, .5), q0 = -Math.PI / 2 + (i + .24) * 2 * Math.PI / n, q1 = q0 + .52 * 2 * Math.PI / n * k; if (k > 0) { let D = ""; for (let j = 0; j <= 12; j++) { const q = lerp(q0, q1, j / 12); D += `${j ? "L" : "M"}${(cx + Math.cos(q) * r * 1.55).toFixed(1)},${(cy + Math.sin(q) * r).toFixed(1)}`; } const e = [cx + Math.cos(q1) * r * 1.55, cy + Math.sin(q1) * r], an = Math.atan2(Math.cos(q1), -Math.sin(q1) * 1.55) * 180 / Math.PI; s += P(D, "none", 12, th.a1) + g(e[0], e[1], 1, P("M-20,-22L14,0L-20,22", "none", 12, th.a1), 1, an); } }
    const hot = t > all ? Math.floor((t - all) * 1.8) % n : -1;
    return s + who(t, -.3, cx, 690, { mood: t > all ? "tired" : "worry", pose: "hug", ...p.who }, .72) + p.items.map((q, i) => pop(t, a(i), ...pos(i), K.box(q, i === hot ? "#ffd84d" : "#fff"), i === hot ? 1.08 : 1)).join("");
  },

  // 8. 소제목
  title: (p, t, d, L, th) => { const r = out(pr(t, 0, .55)) * 1300; return `<circle cx="960" cy="500" r="${r}" fill="${th.a1}"/>` + pop(t, .25, 960, 300, C(0, 0, 84, "#fff") + T(0, 0, p.n, 96)) + [...p.text.split("\n")].map((l, i) => pop(t, .4 + i * .14, 960, 500 + i * 116, T(0, 0, l, 92, { c: "#fff" }))).join("") + P(`M${960 - 180 * pr(t, .7)},${500 + p.text.split("\n").length * 116 - 30}H${960 + 180 * pr(t, .7)}`, "none", 10, "#fff"); },

  // 9. 핵심 문장 글자 등장
  key: (p, t, d, L, th) => { let k = 0, on = false; const ls = p.text.split("\n"), sz = p.size || 96; return ls.map((l, li) => { const ws = l.split(" "), W = K.wOf(l, sz); let x = 960 - W / 2; return ws.map(w => { const ww = K.wOf(w, sz), a = (p.t0 || .1) + (k++) * (p.sp || .2), c = on || /\*/.test(w), o = (on = (w.match(/\*/g) || []).length % 2 ? !on : on, pop(t, a, x + ww / 2, (p.y || 400) + li * sz * 1.4 - (ls.length - 1) * sz * .7 - (ls.length > 2 && !p.who ? 70 : 0), (c ? `<rect x="${-ww / 2 - 10}" y="${sz * .18}" width="${(ww + 20) * pr(t, a + .25, .3)}" height="${sz * .34}" rx="8" fill="#ffd84d"/>` : "") + T(0, 0, w.replace(/\*/g, ""), sz, { c: p.dark ? "#fff" : INK }))); x += ww + K.wOf(' ', sz) ; return o; }).join(""); }).join("") + (p.who ? who(t, -.2, p.who.x || 960, FL + 10, { ...p.who, mood: pickBy(p.who.mood, L, t) }, p.who.s || .72) : who(t, .1, 960, 1210 - 30 * out(pr(t, .1)), { mood: p.mood || 'calm', pose: 'think', lookY: -1, c: p.c }, 1.02)); },

  // 10. 연구 카드
  paper: (p, t, d, L, th) => { const k = back(pr(t, 0, .55)); return g(820, lerp(1300, 455, k), 1, K.paper(1060, 620) + R(-490, -268, K.wOf(p.kicker, 34) + 48, 62, 31, th.a2, 5) + T(-466, -238, p.kicker, 34, { a: "start", c: "#fff" }) + T(-484, p.big ? -150 : -128, p.title, 52, { a: "start" }) + (p.big ? g(-484, 20, 1, T(0, 0, p.big.replace(/\d[\d,]*/, m => Math.round(+m.replace(/,/g, "") * out(pr(t, at(L, p.bigAt ?? 0, d) + .4, 1))).toLocaleString()), 130, { a: "start", c: th.a1 }) + T(0, 112, p.bigNote || "", 40, { a: "start", c: "#5d5a70" })) : p.lines.map((l, i) => g(-484, -10 + i * 78, 1, C(12, 0, 10, th.a1, 0) + T(44, 0, l, 42, { a: "start" }), pr(t, at(L, 0, d) + .6 + i * .5))).join("")) + P("M-484,222H484", "none", 3, "#d9d3c3") + T(-484, 262, p.src, 31, { a: "start", c: "#6b687c" }), 1, -1.2) + who(t, .2, 1600, FL, { mood: "smile", pose: "think", flip: true, look: 1, ...p.who }, 1.02); },

  // 11. 실천 체크리스트
  steps: (p, t, d, L, th) => p.items.map((q, i) => { const a = at(L, (p.from ?? 1) + i, d), y = 200 + i * (p.items.length > 3 ? 168 : 212), k = out(pr(t, a, .45)); return g(lerp(-900, 780, k), y, 1, R(-600, -84, 1200, 168, 30, "#fff") + g(-510, 0, 1.15, K.check(pr(t, a + .7, .4))) + T(-420, q.s ? -26 : 0, q.t, 56, { a: "start", hc: th.a1 }) + (q.s ? T(-420, 40, q.s, 34, { a: "start", c: "#5d5a70" }) : ""), k > 0 ? 1 : 0); }).join("") + who(t, -.2, 1630, FL, { mood: "smile", pose: "point", flip: true, ...p.who }, 1.05),

  // 12. 달력 넘기기
  cal: (p, t, d, L, th) => { const a = at(L, p.at ?? 0, d) + .3, q = clamp((t - a) / Math.max(.5, Math.min(p.dur || 1.6, d - a - 1.1))) * (p.to - p.from), i = Math.floor(q), f = q - i; return who(t, -.3, 600, FL, { mood: "worry", pose: "phone", look: 1, ...p.who, mood: pickBy(p.who?.mood || "worry", L, t) }, 1.15) + g(1260, 480, 2.1, K.cal(p.from + i, p.unit || "일째", th.a1, q >= p.to - p.from ? 1 : f > .7 ? 1 - (f - .7) / .3 : f < .15 && i ? f / .15 : 1)) + (p.note ? label(1260, 850, p.note, 48, "#fff", t, at(L, p.noteAt ?? L.length - 1, d) + .3, INK) : ""); },

  // 13. 문이 열린다
  door: (p, t, d, L, th) => { const a = at(L, p.at ?? 1, d), k = io(pr(t, a, 1.1)); return `<rect width="1920" height="1080" fill="${k > .02 ? "#4b4a68" : "#454462"}"/>` + floor("#3a3955") + `<path d="M1010,${FL - 40}L${lerp(1010, 420, k)},1080H${lerp(1290, 1500, k)}L1290,${FL - 40}Z" fill="rgba(255,214,130,.55)"/>` + R(1000, 250, 300, 582, 8, "#ffdf9a", 12) + (k > .15 ? `<clipPath id="dc"><rect x="1006" y="256" width="288" height="570"/></clipPath><g clip-path="url(#dc)">${g(1165, 850, .82, K.buddy({ c: "a", pose: "wave", mood: "happy" }, t))}</g>` : "") + `<g transform="translate(1000 541) scale(${lerp(1, .1, k).toFixed(3)} 1)">` + R(0, -291, 300, 582, 8, "#a86f45", 9) + R(40, -240, 220, 200, 8, "#96603a", 5) + R(40, 10, 220, 230, 8, "#96603a", 5) + C(262, 6, 14, "#f2c14e", 5) + `</g>` + who(t, -.3, 560, FL, { look: 1, ...p.who, mood: t > a + .8 ? "smile" : (p.who?.mood || "worry"), pose: t > a + .8 ? "idle" : "hug" }, 1.15); },

  // 14. 군중: 각자 자기 생각 중
  crowd: (p, t, d, L, th) => { const a = at(L, p.at ?? 1, d), cs = ["a", "b", "c", "gray", "b", "a", "c"]; return [0, 1, 2, 3, 4, 5, 6].map(i => { const x = 190 + i * 257, mid = i === 3; return mid ? "" : who(t, -.3, x, FL - 20 + (i % 2) * 26, { c: p.gray ? "gray" : cs[i], seed: i, mood: ["calm", "worry", "smile", "flat", "tired", "calm", "worry"][i], look: p.stare && t < a ? (i < 3 ? 1 : -1) : Math.sin(i * 3) * .6, lookY: p.stare && t < a ? 0 : -.6 }, .82) + (t > a && p.thoughts ? pop(t, a + Math.abs(i - 3) * .16, x, 268 + (i % 2) * 74, K.bubble(p.thoughts[i < 3 ? i : i - 1], { think: 1, size: 34, tail: 0 }), .88) : ""); }).join("") + who(t, -.3, 961, FL + 34, { ...p.who, mood: pickBy(p.who?.mood || "worry", L, t) }, 1.0) + (p.label ? label(960, 110, p.label, 50, th.a1, t, at(L, p.labelAt ?? 0, d)) : ""); },

  // 15. 배터리 방전/충전
  battery: (p, t, d, L, th) => { const a = at(L, p.at ?? 0, d) + .2, v = lerp(p.from, p.to, io(pr(t, a, p.dur || Math.max(1.4, d - a - .8)))); return who(t, -.3, 620, FL, { ...p.who, mood: v > .55 ? "smile" : v > .25 ? "calm" : "tired", pose: v > .25 ? "idle" : "down", sweat: v < .2 }, 1.2) + g(1270, 430, 1.9, K.battery(v, t)) + (p.items || []).map((q, i) => pop(t, at(L, q.at ?? 0, d) + .3 + (q.dl ?? i * .7), 1270, 660 + i * 92, K.box(q.t, i % 2 ? th.a2 : "#fff", 0, i % 2 ? dk(th.a2) : {}), .9)).join(""); },

  // 16. 머릿속에 늘어나는 생각 창
  tabs: (p, t, d, L, th) => { const n = p.items.length; return who(t, -.3, 960, FL + 40, { mood: "tired", pose: "cover", ...p.who, mood: pickBy(p.who?.mood || "worry", L, t) }, 1.1) + p.items.map((q, i) => { const a = at(L, p.from ?? 0, d) + .2 + i * (p.gap || .55), [x, y] = [[420, 250], [1500, 220], [350, 480], [1570, 470], [960, 130], [430, 700], [1490, 710]][i], w = Math.max(300, K.wOf(q, 40) + 70); return pop(t, a, x + Math.sin(t * 1.2 + i * 2) * 8, y + Math.cos(t * 1.5 + i) * 8, R(-w / 2, -64, w, 128, 16, "#fff") + `<path d="M${-w / 2},-30V-48Q${-w / 2},-64 ${-w / 2 + 16},-64H${w / 2 - 16}Q${w / 2},-64 ${w / 2},-48V-30Z" fill="${[th.a1, th.a2, "#f2b33d"][i % 3]}" stroke="${INK}" stroke-width="6"/>` + C(w / 2 - 26, -47, 7, "#fff", 0) + T(0, 18, q, 40), 1, Math.sin(i * 2) * 3); }).join(""); },

  // 17. 가면
  mask: (p, t, d, L, th) => { const a = at(L, p.at ?? 1, d), k = 1 - io(pr(t, a, .8)); return BG.spot(th, t) + who(t, -.3, 960, FL, { mood: "worry", pose: "idle", ...p.who, mask: Math.max(k, .001) }, 1.42) + (p.think ? pop(t, a + .7, 1590, 190, K.bubble(p.think, { tail: -.9, think: 1 })) : ""); },

  // 18. 레코드판과 나이 눈금
  record: (p, t, d, L, th) => { const a = at(L, p.at ?? 1, d), k = io(pr(t, a, 1.4)), X = v => 760 + v * 15.5; let h = "M760,700"; for (let y = 0; y <= 60; y += 2) { const q = Math.exp(-Math.pow((y - 14) / (y < 14 ? 5.5 : 9), 2)); h += `L${X(y)},${(700 - 330 * q * k).toFixed(1)}`; } return g(390, 440, 1.25, C(0, 0, 210, INK, 0) + g(0, 0, 1, [180, 150, 120].map(r => C(0, 0, r, "none", 3, "#55536a")).join("") + P("M0,-180A180,180 0 0 1 127,-127", "none", 5, "#8b88a4"), 1, t * 70) + C(0, 0, 76, th.a1) + C(0, 0, 9, "#fff", 0)) + [0, 1, 2].map(i => g(560 + Math.sin(t * 2 + i) * 30, 400 - ((t * 110 + i * 130) % 360), .8, K.note([th.a1, th.a2, "#f2b33d"][i]), .9)).join("") + `<g opacity="${pr(t, a - .3)}">` + `<path d="${h}L${X(60)},700Z" fill="${th.a2}" opacity=".55"/>` + P(h, "none", 9, th.a2) + P("M740,700H1720") + [0, 10, 20, 30, 40, 50, 60].map(v => T(X(v), 742, v + "세", 32)).join("") + `</g>` + (k > .9 ? label(X(14) + 30, 290, p.label, 46, th.a1, t, a + 1.3) + P(`M${X(14)},332V356`, "none", 6) : "") + T(1540, 830, p.note || "", 28, { c: "#6b687c" }); },

  // 19. 끝없이 늘어나는 메뉴판
  menu: (p, t, d, L, th) => { const n = p.n || 24, sh = Math.floor(clamp(t / (p.dur || 2.2)) * n); return Array.from({ length: sh }, (_, i) => { const x = 250 + (i % 8) * 203, y = 130 + Math.floor(i / 8) * 190; return pop(t, i / n * (p.dur || 2.2), x, y, R(-84, -76, 168, 152, 16, "#fff", 6) + C(0, -16, 38, [th.a1, th.a2, "#f2b33d", "#7ca05a", "#8d78b8"][i * 7 % 5], 5) + P("M-44,46H44", "none", 9, "#c9c5d2"), 1, Math.sin(i) * 3); }).join("") + who(t, -.3, 960, FL + 70, { mood: "worry", pose: "think", sweat: true, ...p.who }, .98) + (p.label ? label(960, 352, p.label, 60, th.a1, t, at(L, p.labelAt ?? L.length - 1, d)) : ""); },

  // 20. 계단과 깃발 (목표)
  climb: (p, t, d, L, th) => { const n = 5, a = at(L, p.at ?? 0, d) + .3, k = clamp((t - a) / (p.dur || Math.max(2, d - a - .6))) * (p.upto ?? 4), i = Math.floor(k), f = k - i, X = j => 420 + j * 250, Y = j => 850 - j * 92; return Array.from({ length: n }, (_, j) => R(X(j) - 125, Y(j), 250, 900, 6, j % 2 ? th.a2 : th.soft2)).join("") + P(`M${X(4) + 60},${Y(4)}V${Y(4) - 240}`, "none", 10) + P(`M${X(4) + 60},${Y(4) - 236}L${X(4) + 190 + Math.sin(t * 5) * 8},${Y(4) - 200}L${X(4) + 60},${Y(4) - 150}Z`, th.a1) + T(X(4) + 20, Y(4) - 280, p.goal || "", 50) + g(lerp(X(i), X(Math.min(i + 1, 4)), io(f)) - 20, lerp(Y(i), Y(Math.min(i + 1, 4)), io(f)) - Math.sin(f * Math.PI) * 50, .66, K.buddy({ mood: "smile", ...p.who }, t)); },

  // 21. 줄어드는/커지는 스포트라이트 (시선)
  spotlight: (p, t, d, L, th) => { const a = at(L, p.at ?? 1, d), k = io(pr(t, a, 1)), r = lerp(430, p.small || 150, p.shrink ? k : 0); return `<rect width="1920" height="1080" fill="${th.bg}"/>` + floor(th.floor) + [0, 1, 2, 3, 4, 5].map(i => who(t, -.3, [170, 430, 660, 1260, 1490, 1750][i], FL - 10, { c: ["a", "b", "c", "gray", "b", "a"][i], seed: i, look: p.shrink && k > .5 ? [-1, .4, -.5, .7, 1, 1][i] : i < 3 ? 1 : -1, mood: "calm" }, .84)).join("") + `<path fill-rule="evenodd" d="M0,0H1920V1080H0ZM960,${540 - r * 1.12}A${r},${r * 1.12} 0 1 0 960.1,${540 - r * 1.12}Z" fill="rgba(28,27,40,${lerp(.72, .1, p.shrink ? k : 0)})"/>` + who(t, -.3, 960, FL, { ...p.who, mood: pickBy(p.who?.mood || "worry", L, t) }, 1.02) + (p.label ? label(960, 110, p.label, 50, th.a1, t, at(L, p.labelAt ?? 0, d)) : ""); },

  // 22. 침대 (밤에 뒤척임)
  bed: (p, t, d, L, th) => BG.night(th, t) + R(330, 560, 70, 300, 16, "#8b5a3c") + R(380, 700, 1180, 150, 30, "#8b5a3c") + R(400, 610, 1140, 130, 40, "#fff") + g(590, 590, 1, R(-150, -60, 300, 120, 54, "#fff")) + g(600, 520, .92, K.head({ look: .5, ...p.who, mood: pickBy(p.who?.mood || "tired", L, t) }, t), 1, -16) + P(`M700,${610 + Math.sin(t * 2) * 4}C860,530 1300,560 1560,620V780H700C670,730 670,660 700,610Z`, th.a1) + P("M790,640C960,600 1260,610 1500,660", "none", 5, "rgba(0,0,0,.2)") + (p.say_ || []).map(b => pop(t, at(L, b.at, d) + (b.dl || .15), b.x, b.y, K.bubble(b.t, { think: b.th, tail: b.tail ?? -1 }))).join("") + props(p, t, d, L),

  // 썸네일
  thumb: (p, t, d, L, th) => `<rect width="1920" height="1080" fill="${th.a1}"/>` + C(1460, 620, 560, "#ffe3b8", 0) + g(1460, 1300, 1, K.buddy({ ...p, tilt: -4 }, 1), 1).replace("scale(1.0000)", "scale(2.1)") + (p.props || []).map(q => g(q.x, q.y, q.s || 2, PROP[q.k](q, 1), 1, q.r || 0)).join("") + p.text.split("\n").map((l, i, A) => { const sz = Math.min(190, 1060 / K.wOf(l, 1)); return T(90, 540 + (i - (A.length - 1) / 2) * 215, l, sz, { a: "start", c: "#fff", st: INK, sw: 26, hc: "#ffd84d" }); }).join(""),

  // 23. 마무리
  end: (p, t, d, L, th) => BG.warm() + who(t, -.3, 960, FL, { mood: "happy", pose: "wave", ...p.who }, 1.2) + (p.text ? p.text.split("\n").map((l, i) => pop(t, .3 + i * .2, 960, 130 + i * 84, T(0, 0, l, 70, { st: "#fff", sw: 16 }))).join("") : ""),
};
const OWN = new Set(["iceberg", "door", "spotlight", "bed", "end", "mask", "thumb"]);

// 자막: 현재 읽는 낱말을 노란색으로
function caption(c, t) {
  if (!c) return ""; const sz = 54, w = K.wOf(c.text, sz, 'Pretendard') + 84; let acc = 0; const ws = c.text.split(" "), tot = ws.reduce((a, x) => a + x.length + .6, 0), p = clamp((t - c.a) / Math.max(.1, c.b - c.a));
  const sp = ws.map(x => { const s = acc / tot; acc += x.length + .6; const on = p >= s && p < acc / tot; return `<tspan fill="${on ? "#ffd84d" : "#fff"}">${x.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</tspan>`; }).join(" ");
  return `<rect x="${960 - w / 2}" y="944" width="${w}" height="92" rx="24" fill="rgba(30,28,42,.9)"/><text x="960" y="1008" text-anchor="middle" font-family="Pretendard" font-weight="800" font-size="${sz}" xml:space="preserve">${sp}</text>`;
}
export function frame(tl, t) {
  let s = tl.scenes[0]; for (const x of tl.scenes) if (t >= x.start) s = x;
  const lt = t - s.start, th = tl.theme, z = 1 + .035 * io(clamp(lt / s.dur)) * (s.zoom ?? 1), inS = s.s === "title" ? "" : "";
  const bg = s.s === "title" || s.s === "split" ? BG.plain(th) : OWN.has(s.s) ? "" : BG[s.bg || "plain"](th, lt);
  let z2 = 1, zy = 470, zx = 960 + (s.px || 0); if (s.s === 'act' && s.punch !== 0 && s.who?.length === 1 && !s.say_ && !s.props && !s.label) { const a = s.L[s.punch ?? s.L.length - 1] ?? 0; z2 = a > .5 ? lerp(1.12, 1.5, out(pr(lt, a - .1, .35))) : 1.25; zy = 400; zx = s.who[0].x ?? 960; }
  const c = tl.caps.find(c => t >= c.a && t < c.b + .12);
  const x = zx, y = zy, fl = lt < .1 && s.i && s.s !== "title" ? `<rect width="1920" height="1080" fill="#fff" opacity="${(.35 * (1 - lt / .1)).toFixed(2)}"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><g transform="translate(${x} ${y}) scale(${(z * z2).toFixed(4)}) translate(${-x} ${-y})">${bg}${S[s.s](s, lt, s.dur, s.L, th)}</g>${fl}${caption(c, t)}</svg>`;
}
