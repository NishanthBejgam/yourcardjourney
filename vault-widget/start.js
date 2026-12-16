// ICONS. `Icon(name, {style, fill})` draws Phosphor Icons by their names ("arrow-up-right"), in a square of 1.2 x the font. No SF Symbols, no logos. The drawing is smaller than its square: font 17 beside words and in buttons, 20 in a tile. Find a name: `check.mjs --icons coffee rain`.
// STYLES. No `style`: lines, for controls and beside words; bold at weight semibold or more, also an inherited one ("bold" and "regular" force it). "fill": solid, for the on state, tiny sizes and busy ground. "duotone": thin lines over a pale shape, for things (sun, cup, pet) from font 17 on: take it where icons tell rows or cells apart, and for an empty state. The prop `fill` gives that shape a second color: the thing's own or the accent. Keep it far from the lines' color in both modes, as in `Icon("sun", {font: 28, style: "duotone", color: "#3A2A00", fill: "#FFC53D"})`; under white lines take a middle or deep tone. A tinted or clear Home Screen drops that color: never show a state by it. 1 style for the things of a widget, plus "fill" for on. plus, minus, x, check, checks and dots-three keep lines: fill and duotone put them in a box. fill does so with waves, chart-line and list-checks too, and puts snowflake on a disc.
// AN IDEA that you may use, not a rule: if the widget is about 1 thing that an icon shows well (a cat, a plant, a coffee, a race, a target), 1 duotone icon of it in 2 colors, font 40 to 56, can name the subject in the FIRST picture. Pick its place by the direction: beside the title, beside the number, in a corner, in a ring, on a badge or a stamp. Look the thing up with `--icons`. Leave it out where you draw the thing, or where the number or the manner needs the room.
// Actions: plus minus x check checks plus-circle x-circle check-circle circle play pause stop shuffle arrow-clockwise (refresh) arrow-counter-clockwise (reset) arrow-bend-up-left (undo) arrows-clockwise pencil-simple trash copy export (share) magnifying-glass gear-six dots-three
// Arrows: arrow-up arrow-down arrow-left arrow-right arrow-up-right arrow-square-out caret-up caret-down caret-left caret-right trend-up trend-down
// State: warning warning-circle info question prohibit seal-check lock lock-open eye eye-slash bell bell-slash cloud-slash (offline) star heart flag push-pin thumbs-up smiley crown target trophy lightning lightbulb fire sparkle
// Time, sky, place: clock timer alarm hourglass calendar sun sun-horizon moon moon-stars cloud cloud-sun cloud-rain cloud-snow cloud-fog cloud-lightning drop wind snowflake umbrella thermometer globe map-pin house buildings tree leaf mountains waves
// Things: envelope chat phone user users book-open note file folder list-checks gift ticket key coffee fork-knife pill barbell bed bicycle car train airplane person-simple-run paw-print plant credit-card wallet coins chart-bar chart-line gauge camera music-note headphones game-controller dice-five cake wrench broom brain
// 4 names draw another thing than in Phosphor: memory a brain, notification a bell, share an arrow out of a box, book an open book. Names in older widgets (add, starFilled) still work. Weather in 2 or 3 colors: `skyGlyph` of parts.js, not mixed with the cloud icons. If no icon shows the thing: draw it, say it in a word, or leave it out: no icon of another meaning, no emoji in its place. A thin icon over 40 pt is no hero: take duotone or fill, or draw it.

// 1. FUNCTIONS. Copy into widget.js only those that you use, as they are, with those that they call. x, y, w, h, d, r are points from the top left. A part with x and y goes into pin(...).
// PARTS. Copy the ones that you need, as they are. x, y, w, h, d are points from the top left of the widget. A part with x and y goes into pin(...).
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const pin = (...kids) => ZStack({ align: "topLeading", ...FULL, frameAlign: "topLeading" }, kids);
const box = (x, y, w, h, ...kids) => ZStack({ align: "topLeading", width: w, height: h, frameAlign: "topLeading", offset: { x, y } }, kids);   // a part with its own 0...1 room for Paths
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;                                       // the same chance at each render
const draw = (d, w, h, paint) => Path({ d, width: w, height: h, ...paint });
const line = (color, lineWidth = 2) => ({ stroke: color, lineWidth, lineCap: "round" });
// system(): the parts of TYPE AND GRID in 1 palette, each color a {light, dark} pair or 1 value. With no argument: the white card. root: the props of the root. t: a text in the ink, second: in gray. hero: a value under its label. pair: a title over its gray line. chip: a value on a flat sign. tile: an icon on a plate. box: a group on the well color. main and quiet take o.icon and o.font. round: a button with only an icon. Its code is in the example.
// DATES AND COUNTS. Do not work out a date, a count of days, a streak or the moon anew: copy these, as they are. The first 5 (DAY, dayAt, FORMATS and formatOf, dayOf, partsOf) go with each of the others.
// A day is a whole number here: the count of calendar days since Jan 1 1970. Days add and subtract as numbers, with no hours, no zone and no change of the clocks between them. dayAt, dayOf, nextOccurrence and nextWeekday give such a day.
// now is ctx.now and zone is ctx.timeZone, each time. when: ms, seconds (as many APIs send them), a Date, a day, or a text of an API ("2026-11-30", "2026-11-30T18:00": the day as it stands there. With "Z" or "+01:00" at its end: that moment, in the zone).
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;                                           // month: 1 to 12. dayAt(2026, 11, 31) is Dec 1
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };   // each format is made 1 time: to make one is slow
const dayOf = (when, zone) => {   // NaN when there is no date: null, "", a text that is no date. Guard it, and show a dash
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;   // a day already
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};   // 1e9 to 4e9 are the seconds of 2001 to 2096. As ms they would be 5 weeks of 1970
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };   // weekday: 0 is Sunday
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));   // the weekday and the date from 1 number: "Sat, Nov 14"
const daysUntil = (when, now, zone) => dayOf(when, zone) - dayOf(now, zone);                                        // calendar days: 0 is today, 1 is tomorrow, below 0 is past
const sayIn = n => (n === 0 ? "today" : n === 1 ? "tomorrow" : n === -1 ? "yesterday" : n > 0 ? "in " + n + " days" : -n + " days ago");
const count = (n, one, many = one + "s") => n + " " + (+n === 1 ? one : many);                                       // "1 day", "2 days", "0 days"
const nextOccurrence = (month, n, now, zone) => { const today = dayOf(now, zone), year = partsOf(today).year; for (let y = year; y <= year + 8; y++) { const day = dayAt(y, +month, +n); if (day >= today && partsOf(day).n === +n) return day; } return undefined; };   // a birthday, a holiday: today counts. Feb 29 waits for a leap year. Feb 30: undefined
const nextWeekday = (weekday, now, zone) => { const today = dayOf(now, zone); return today + (weekday - partsOf(today).weekday + 7) % 7; };   // today counts
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);                                      // a forecast: daysFrom(dayOf(now, zone), 5)
// For `timeline`: 1 picture ahead at the start of each of the next n days, by the iPhone's own clock and zone. No code runs by itself at midnight. With `refreshMinutes: 720` the list is made anew long before it ends, and each entry costs memory and time, so 3 are enough: timeline(ctx) { return midnights(ctx.now); }
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);         // the 7 days of the week that holds the day. firstWeekday: 0 Sunday, 1 Monday
const weekNumber = day => { const thursday = day - (partsOf(day).weekday + 6) % 7 + 3; return 1 + Math.floor((thursday - dayAt(partsOf(thursday).year, 1, 1)) / 7); };   // ISO 8601
const dayOfYear = day => day - dayAt(partsOf(day).year, 1, 1) + 1;
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const monthGrid = (year, month, firstWeekday = 0) => { const first = weekOf(dayAt(year, month, 1), firstWeekday)[0], weeks = Math.ceil((dayAt(year, month + 1, 1) - first) / 7); return Array.from({ length: weeks }, (_, w) => daysFrom(first + w * 7, 7).map(day => ({ day, n: partsOf(day).n, inMonth: partsOf(day).month === (month + 11) % 12 + 1 }))); };   // rows of 7 cells. Leave a cell empty, or faint, when inMonth is false
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));   // the head of the grid, in the same order
// markOf(day): true (or 1, or a time) when the day is done, false when it has failed, undefined when it has no mark. Today with no mark is still open and does not end the streak. Today failed gives 0. The count stops at the first day that is not done, and after 10 years.
const streak = (markOf, today) => { if (markOf(today) === false) return 0; let n = 0; for (let day = markOf(today) ? today : today - 1; markOf(day) && n < 3660; day--) n++; return n; };
const bestStreak = (markOf, first, today) => { let best = 0, run = 0; for (let day = first; day <= today; day++) { run = markOf(day) ? run + 1 : 0; best = Math.max(best, run); } return best; };
const share = (part, whole) => (!(whole > 0) || !(part > 0) ? 0 : part >= whole ? 100 : Math.min(Math.max(Math.round(part / whole * 100), 1), 99));   // the % for the words, rounded. 100 only when all is done, 0 only when nothing is. The bar takes part / whole

// 2. THE EXAMPLE for your build. Take its build and its finish (type, gaps, parts, calm), not its colors. For the very same subject keep its motif too.
// EXAMPLE, level 2. Build: prices from the net: the chart is the hero. The request: "widget idea: bitcoin and ethereum price with 24h change and a sparkline"
// Deep blue. Motif: a gold coin with its sign, the day as a flat area from edge to edge, the ground of what stands under it. Green or red says only the change. Learn: `system` in color, load() and its failure, a Chart in a fullBleed root, Refresh from medium on.
// widget.json: "updates": [{"kind": "poll", "origin": "inferred", "minutes": 15}]
// look: {"level":2,"idea":"Where bitcoin and ether stand, and which way they go","hero":"The price under its name, over the day as a filled area","verdict":"none","archetype":"chart","palette":"deep blue, a gold coin, green for up, red for down","type":"default"}
const API = "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum&sparkline=true&price_change_percentage=24h,7d";
const UP = "#7DF5B8", DOWN = "#FFB3AB", INK = "#FFFFFF", GOLD = "#FFC63A", HILL = "#6B76FF52", BLUE = { light: "#2327A0", dark: "#171A63" };
// from parts.js, as it is
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    tile: (name, o = {}) => Icon(name, { font: 20, color: accent, width: 36, height: 36, background: well, cornerRadius: 12, ...o }),
    hero: (label, value, font = 34, o = {}) => VStack({ align: "leading", spacing: 2 }, t(label, 15, "regular", { color: gray }), t(value, font, "bold", { contentTransition: "numericText", accentable: true, ...o })),
    pair: (title, line, font = 15, o = {}) => VStack({ align: "leading", spacing: font > 13 ? 6 : 4, maxWidth: "infinity", frameAlign: "leading" }, t(title, font, "semibold", o), line ? t(line, font, "regular", { color: gray, ...o }) : null),
    chip: (value, font = 15, o = {}) => t(value, font, "bold", { color: ground, background: accent, cornerRadius: 10, height: 36, padding: { horizontal: 8 }, ...o }),
    box: (o, ...kids) => VStack({ align: "leading", spacing: 6, padding: 12, background: well, cornerRadius: 16, ...o }, kids),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const { t, second, round, root } = system({ ground: BLUE, ink: INK, gray: "#FFFFFFC2", accent: GOLD }), digits = { monospacedDigit: true }, WIDE = { maxWidth: "infinity" }, LEFT = { ...WIDE, frameAlign: "leading" };
const NAMES = { bitcoin: "Bitcoin", ethereum: "Ether" }, SYM = { bitcoin: "BTC", ethereum: "ETH" };

const money = (ctx, v) => new Intl.NumberFormat(ctx.locale, { style: "currency", currency: "USD", maximumFractionDigits: v >= 1000 ? 0 : 2 }).format(v);
const tone = v => (v >= 0 ? UP : DOWN);
const signed = v => (v >= 0 ? "+" : "-") + Math.abs(v).toFixed(2) + "%";
const move = v => HStack({ spacing: 4 }, t(Math.abs(v).toFixed(2) + "%", 15, "semibold", { color: tone(v), ...digits, fixedSize: true }), Icon(v >= 0 ? "arrow-up-right" : "arrow-down-right", { label: v >= 0 ? "Up" : "Down", font: 17, weight: "semibold", color: tone(v) }));
const ridge = (c, h) => Chart({ type: "area", data: c.hours, color: HILL, smooth: true, domain: [Math.min(...c.hours), Math.max(...c.hours)], xAxis: false, yAxis: false, height: h, ...WIDE });
const coin = (d, eth) => { const o = { color: BLUE, width: d, height: d, background: eth ? INK : GOLD, clip: "circle" }; return eth ? t("Ξ", 20, "bold", o) : Icon("currency-btc", { font: d > 36 ? 40 : 20, style: "bold", ...o }); };
const hill = (o, ...kids) => VStack({ spacing: 0, background: HILL, ...WIDE, ...o }, kids);
const price = (ctx, c, size) => t(money(ctx, c.price), size, size > 20 ? "bold" : "semibold", { ...(size > 20 ? {} : digits), minScale: 0.8, contentTransition: "numericText" });
const fact = (label, value, align = "leading", color = INK) => VStack({ align, spacing: 4, ...WIDE, frameAlign: align }, t(value, 13, "semibold", { ...digits, color }), second(label, 13));
const link = (c, ...kids) => Link("https://www.coingecko.com/en/coins/" + c.id, ...kids);

widget = {
  layout: 2,
  initialState: { coins: [] },
  refreshMinutes: 15,
  async load(ctx) {
    const list = await (await fetch(API)).json();
    ctx.state.coins = ["bitcoin", "ethereum"].map(id => list.find(c => c.id === id)).filter(Boolean).map(c => ({
      id: c.id, price: c.current_price, high: c.high_24h, low: c.low_24h, day: c.price_change_percentage_24h, week: c.price_change_percentage_7d_in_currency,
      open: c.current_price / (1 + c.price_change_percentage_24h / 100),
      hours: c.sparkline_in_7d.price.slice(-25).map(v => Math.round(v * 100) / 100), days: c.sparkline_in_7d.price.filter((_, i) => i % 4 === 0).map(v => Math.round(v * 100) / 100) }));
  },
  leftOut: { small: ["refresh"] },
  actions: { async refresh(ctx) { await widget.load(ctx); } },
  render(ctx) {
    const [btc, eth] = ctx.state.coins, f = ctx.family, H = ctx.height;
    const card = { ...root, fullBleed: true, padding: 0, spacing: 0 }, gap = Spacer({ minLength: 4 });
    if (!btc || !eth) return VStack(card, HStack({ ...LEFT, padding: 16 }, coin(56)), gap, hill({ padding: 20, height: H * 0.4, frameAlign: "bottom" }, t(ctx.loadError ? "No prices now" : "Getting prices", 15, "semibold", LEFT)));
    const again = ZStack({ padding: 16 }, round("arrow-clockwise", "Refresh", "refresh", undefined, { background: BLUE, border: { color: "#FFFFFF4D", width: 1 }, clip: "circle" }));
    const lead = (c, size) => link(c, HStack({ spacing: 12 }, coin(size > 20 ? 56 : 44, c === eth), VStack({ align: "leading", spacing: size > 20 ? 2 : 6 }, HStack({ spacing: 8 }, second(NAMES[c.id]), move(c.day)), price(ctx, c, size))));
    if (f === "small") return VStack(card, VStack({ align: "leading", spacing: 4, ...LEFT, padding: { horizontal: 20, top: 16 } }, HStack({ spacing: 8, margin: { leading: -4 } }, coin(36), VStack({ align: "leading", spacing: 4 }, second(SYM[btc.id], 13), t(signed(btc.day), 13, "semibold", { color: tone(btc.day), ...digits }))), price(ctx, btc, 28)),
      gap, ridge(btc, H - 142), hill({ padding: { horizontal: 20, top: 6, bottom: 20 } }, HStack({ spacing: 4 }, second(SYM[eth.id], 15, LEFT), t(money(ctx, eth.price), 15, "semibold", { color: tone(eth.day), ...digits, fixedSize: true }))));
    if (f === "medium") return ZStack({ ...card, align: "bottomTrailing" }, VStack({ spacing: 0, ...FULL },
      HStack({ align: "top", spacing: 8, padding: { horizontal: 20, top: 20 } }, lead(btc, 34), Spacer({ minLength: 0 }), link(eth, VStack({ align: "trailing", spacing: 6 }, second(NAMES[eth.id]), price(ctx, eth, 15), move(eth.day)))),
      gap, ridge(btc, H - 116), hill({ height: 20 })), again);
    const big = f === "extraLarge", room = H - (big ? 308 : 268), air = big ? 20 : 12;
    const block = (c, size, pad) => VStack({ align: "leading", spacing: air, ...LEFT, padding: { horizontal: 20, top: pad, bottom: air - 4 } }, lead(c, size),
      HStack({ spacing: 8, ...WIDE }, fact("24 h high", money(ctx, c.high)), fact("24 h low", money(ctx, c.low)), fact("7 days", signed(c.week), "trailing", tone(c.week))));
    return ZStack({ ...card, align: "topTrailing" }, VStack({ ...FULL, spacing: 0 }, block(btc, 34, 20), gap, ridge(btc, Math.round(room * 0.58)),
      hill({}, block(eth, 20, air), ridge(eth, Math.round(room * 0.42)), hill({ height: 16 }))), again);
  },
};
