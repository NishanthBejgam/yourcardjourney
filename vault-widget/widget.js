// Card Vault + Gift Card Vault downloads. Counts are constants: change them here when a new milestone is reached.
const APPS = [
  { name: "Card Vault", line: "Cards, safely locked away.", url: "https://cardvault.yourcardjourney.store/", count: 500, gift: false,
    ground: { linear: ["#5D5FEF", "#7C3AED", "#9333EA"], from: "topLeading", to: "bottomTrailing" }, deep: "#4B3FC8" },
  { name: "Gift Card Vault", line: "All vouchers, secured.", url: "https://giftcardvault.yourcardjourney.store/", count: 500, gift: true,
    ground: { linear: ["#2160D0", "#3A2FC9"], from: "topLeading", to: "bottomTrailing" }, deep: "#3A2FC9" },
];
const INK = "#FFFFFF", SOFT = "#FFFFFFE6", ORANGE = "#FF7A2F", NIGHT = "#1E1B4B";
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEFT = { maxWidth: "infinity", frameAlign: "leading" };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o });
const soft = (s, font = 15, o = {}) => t(s, font, "regular", { color: SOFT, ...o });
const num = (ctx, n) => new Intl.NumberFormat(ctx.locale).format(n) + "+";
const total = () => APPS.reduce((a, b) => a + b.count, 0);

// The apps' own mark (white card, orange stripe, keyhole; ribbon and bow for gifts), drawn from the 72-unit icon.
// View box x 11..61, y 11..54, so the frame is 50 x 43.
const VX = 11, VY = 11, VW = 50, VH = 43;
const P = (x, y) => [(x - VX) / VW, (y - VY) / VH];
const rr = (x, y, w, h, r) => [["M", ...P(x + r, y)], ["L", ...P(x + w - r, y)], ["A", ...P(x + w - r, y + r), r / VH, 270, 360], ["L", ...P(x + w, y + h - r)],
  ["A", ...P(x + w - r, y + h - r), r / VH, 0, 90], ["L", ...P(x + r, y + h)], ["A", ...P(x + r, y + h - r), r / VH, 90, 180], ["L", ...P(x, y + r)], ["A", ...P(x + r, y + r), r / VH, 180, 270], ["Z"]];
const disc = (x, y, r) => [["M", ...P(x + r, y)], ["A", ...P(x, y), r / VH, 0, 360], ["Z"]];
const quad = pts => [["M", ...P(...pts[0])], ...pts.slice(1).map(p => ["L", ...P(...p)]), ["Z"]];
const mark = (app, w) => {
  const h = w * VH / VW, dy = app.gift ? 3.5 : 0, kx = app.gift ? 39.5 : 36, path = (d, paint) => Path({ d, width: w, height: h, ...paint });
  const key = [...disc(kx, 40 + dy, 4.6), ...quad([[kx - 2.41, 42.53 + dy], [kx + 2.42, 42.53 + dy], [kx + 4.03, 48.74 + dy], [kx - 4.02, 48.74 + dy]])];
  const bars = app.gift ? rr(46, 43.5 + dy, 8, 2.8, 1.4) : [...rr(18, 43.5, 9, 2.8, 1.4), ...rr(45, 43.5, 9, 2.8, 1.4)];
  return ZStack({ align: "topLeading", width: w, height: h, label: app.name + " icon" },
    path(rr(13, 21 + dy, 46, 31, 7), { fill: "#FFFFFF" }),
    path(quad([[13, 27 + dy], [59, 27 + dy], [59, 31.6 + dy], [13, 31.6 + dy]]), { fill: ORANGE }),
    app.gift ? path(quad([[21.5, 21 + dy], [26.1, 21 + dy], [26.1, 52 + dy], [21.5, 52 + dy]]), { fill: ORANGE }) : null,
    app.gift ? path([...disc(19.6, 17.6, 3.6), ...disc(28, 17.6, 3.6)], { stroke: ORANGE, lineWidth: Math.max(1.5, w * 2.7 / VW) }) : null,
    app.gift ? path(disc(23.8, 21, 3), { fill: ORANGE }) : null,
    path(key, { fill: app.deep }),
    path(bars, { fill: { color: app.deep, opacity: 0.55 } }));
};

const dl = size => Icon("download-simple", { font: size, weight: "bold", color: INK, label: "downloads" });
// One half: the app's own ground, its mark, name and count.
const half = (ctx, app, o) => ZStack({ align: "topLeading", ...FULL },
  Rectangle({ fill: app.ground }),
  VStack({ align: "leading", spacing: 0, ...FULL, padding: o.pad },
    mark(app, o.mark), Spacer({ minLength: 8 }),
    t(app.name, o.nameFont, "semibold", { color: INK, ...LEFT, lineLimit: 1, minScale: 0.85 }),
    o.line ? soft(app.line, 15, { lineLimit: 2, ...LEFT, padding: { top: 8 } }) : null,
    t(num(ctx, app.count), o.hero, "bold", { padding: { top: o.line ? 12 : 2 }, contentTransition: "numericText", accentable: true }),
    soft("downloads", o.unit)));
// Both together, on the night ground.
const both = (ctx, o) => VStack({ align: "leading", spacing: 2, ...FULL, frameAlign: "leading", padding: o.pad, background: NIGHT },
  Spacer({ minLength: 0 }),
  soft("Both vaults together", 15),
  HStack({ spacing: 8 }, t(num(ctx, total()), o.hero, "bold", { accentable: true }), dl(o.hero >= 34 ? 28 : 17)),
  soft("downloads", 15),
  Spacer({ minLength: 0 }));
// A band of small: count with its arrow, name, on the app's own ground.
const band = (ctx, app, pad) => ZStack({ align: "leading", ...FULL },
  Rectangle({ fill: app.ground }),
  VStack({ align: "leading", spacing: 6, ...FULL, frameAlign: "leading", padding: pad },
    t(app.name, 15, "semibold", { color: INK, minScale: 0.8 }),
    HStack({ spacing: 4 }, t(num(ctx, app.count), 20, "bold", { accentable: true }), dl(17))));

widget = {
  layout: 2,
  initialState: {},
  render(ctx) {
    const f = ctx.family, [cv, gv] = APPS;
    const root = { containerBackground: { linear: [NIGHT, NIGHT] }, tint: "#C4B5FD", color: INK, design: "rounded", lineGap: 3, fullBleed: true, padding: 0, spacing: 0, ...FULL };
    if (f === "small") return VStack(root, band(ctx, cv, { leading: 20, trailing: 16, top: 20, bottom: 12 }), band(ctx, gv, { leading: 20, trailing: 16, top: 12, bottom: 20 }));
    if (f === "medium") {
      const o = { mark: 36, nameFont: 15, hero: 34, unit: 15 };
      return HStack(root, half(ctx, cv, { ...o, pad: { leading: 20, trailing: 12, vertical: 20 } }), half(ctx, gv, { ...o, pad: { leading: 16, trailing: 20, vertical: 20 } }));
    }
    if (f === "extraWide") {
      const o = { mark: 72, nameFont: 17, hero: 48, unit: 15, line: true };
      return HStack(root, both(ctx, { hero: 48, pad: 20 }),
        HStack({ spacing: 0, ...FULL }, half(ctx, cv, { ...o, pad: 20 }), half(ctx, gv, { ...o, pad: 20 })));
    }
    const big = f === "extraLarge", o = { mark: big ? 96 : 56, nameFont: 17, hero: 48, unit: 15, line: big };
    return VStack(root,
      HStack({ spacing: 0, ...FULL }, half(ctx, cv, { ...o, pad: { leading: 20, trailing: 12, vertical: 20 } }), half(ctx, gv, { ...o, pad: { leading: 16, trailing: 20, vertical: 20 } })),
      VStack({ spacing: 0, maxWidth: "infinity", height: big ? 150 : 120 }, both(ctx, { hero: big ? 48 : 28, pad: 20 })));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("download-simple", { font: 14, weight: "bold", label: "downloads" }), Text("1K+", { font: 15, weight: "bold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Vault downloads", { font: 15, weight: "semibold", lineLimit: 1 }),
      Text(APPS[0].name + " " + num(ctx, APPS[0].count), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Text(APPS[1].name + " " + num(ctx, APPS[1].count), { font: 15, lineLimit: 1, minScale: 0.6 })),
    inline: ctx => Text("Vaults: " + num(ctx, total()) + " downloads"),
  },
};
