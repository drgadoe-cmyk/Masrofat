const { useState, useEffect, useMemo, useRef } = React;
const CATEGORIES = [
  { id: "food", ar: "\u0623\u0643\u0644", en: "Food", icon: "\u{1F37D}\uFE0F", color: "#7CB342" },
  { id: "transport", ar: "\u0645\u0648\u0627\u0635\u0644\u0627\u062A", en: "Transport", icon: "\u{1F697}", color: "#455A64" },
  { id: "bills", ar: "\u0641\u0648\u0627\u062A\u064A\u0631", en: "Bills", icon: "\u{1F3E0}", color: "#8D6E63" },
  { id: "grocery", ar: "\u062E\u0636\u0627\u0631 \u0648\u0641\u0627\u0643\u0647\u0629", en: "Groceries", icon: "\u{1F6D2}", color: "#7CB342" },
  { id: "meat", ar: "\u0644\u062D\u0648\u0645 \u0648\u0641\u0631\u0627\u062E", en: "Meat & Poultry", icon: "\u{1F357}", color: "#E64A3B" },
  { id: "health", ar: "\u0635\u062D\u0629", en: "Health", icon: "\u{1F48A}", color: "#7E57C2" },
  { id: "fun", ar: "\u062A\u0631\u0641\u064A\u0647", en: "Fun", icon: "\u{1F389}", color: "#26A69A" },
  { id: "edu", ar: "\u062A\u0639\u0644\u064A\u0645", en: "Education", icon: "\u{1F4DA}", color: "#5C6BC0" },
  { id: "shopping", ar: "\u062A\u0633\u0648\u0642", en: "Shopping", icon: "\u{1F6CD}\uFE0F", color: "#EC407A" },
  { id: "car", ar: "\u0633\u064A\u0627\u0631\u0629", en: "Car", icon: "\u{1F699}", color: "#546E7A" },
  { id: "fuel", ar: "\u0628\u0646\u0632\u064A\u0646", en: "Fuel", icon: "\u26FD", color: "#F57C00" },
  { id: "maintenance", ar: "\u0635\u064A\u0627\u0646\u0629", en: "Maintenance", icon: "\u{1F527}", color: "#6D4C41" },
  { id: "other", ar: "\u0645\u0635\u0627\u0631\u064A\u0641 \u0623\u062E\u0631\u0649", en: "Other", icon: "\u25A6", color: "#9E9E9E" }
];
const catById = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
// Category list with long-press drag reordering from the handle.
function SortableCategories({ items, onReorder, renderRow, handleLabel }) {
  const h = React.createElement;
  const listRef = React.useRef(null);
  const g = React.useRef(null); // the gesture in progress
  const [drag, setDrag] = React.useState(null);
  const stop = () => {
    if (!g.current) return;
    clearTimeout(g.current.timer);
    clearInterval(g.current.scrollTimer);
    g.current = null;
    setDrag(null);
  };
  React.useEffect(() => stop, []);
  function update() {
    const d = g.current;
    const me = d.rows[d.from];
    const last = d.rows[d.rows.length - 1];
    const raw = d.y - d.startY + d.scroller.scrollTop - d.startScroll;
    const dy = Math.max(d.rows[0].top - me.top, Math.min(last.top + last.height - me.top - me.height, raw));
    // The dragged row takes a place once its leading edge passes the middle of that row.
    let to = d.from;
    d.rows.forEach((r, i) => {
      const mid = r.top + r.height / 2;
      if (i > d.from && me.top + me.height + dy > mid) to = Math.max(to, i);
      if (i < d.from && me.top + dy < mid) to = Math.min(to, i);
    });
    d.to = to;
    setDrag({ from: d.from, to, dy, height: me.height });
  }
  function down(e, i) {
    if (g.current || e.button > 0) return;
    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    const d = g.current = { from: i, to: i, pointer: e.pointerId, y: e.clientY, startY: e.clientY, active: false };
    d.timer = setTimeout(() => {
      d.active = true;
      d.scroller = listRef.current.parentElement;
      d.startScroll = d.scroller.scrollTop;
      d.startY = d.y;
      d.rows = [...listRef.current.children].map((r) => ({ top: r.offsetTop, height: r.offsetHeight }));
      d.scrollTimer = setInterval(() => {
        const box = d.scroller.getBoundingClientRect();
        const step = d.y < box.top + 50 ? -7 : d.y > box.bottom - 50 ? 7 : 0;
        if (step) { d.scroller.scrollTop += step; update(); }
      }, 16);
      if (navigator.vibrate) navigator.vibrate(20);
      update();
    }, 300);
  }
  function move(e) {
    const d = g.current;
    if (!d || e.pointerId !== d.pointer) return;
    d.y = e.clientY;
    if (d.active) update();
    else if (Math.abs(d.y - d.startY) > 10) stop();
  }
  function place(from, to) {
    const ids = items.map((c) => c.id);
    ids.splice(to, 0, ids.splice(from, 1)[0]);
    onReorder(ids);
  }
  function up(e) {
    const d = g.current;
    if (!d || e.pointerId !== d.pointer) return;
    if (d.active && d.to !== d.from) place(d.from, d.to);
    stop();
  }
  return h("div", { ref: listRef, style: { position: "relative", border: "1px solid #ECEDF3", borderRadius: 18, boxShadow: "0 4px 16px rgba(28,31,48,0.06)", userSelect: "none", WebkitUserSelect: "none", WebkitTouchCallout: "none" } }, items.map((c, i) => {
    const mine = drag && drag.from === i;
    let shift = 0;
    if (drag && !mine) shift = i > drag.from && i <= drag.to ? -drag.height : i < drag.from && i >= drag.to ? drag.height : 0;
    const handle = h("button", {
      type: "button",
      "aria-label": handleLabel,
      onPointerDown: (e) => down(e, i),
      onPointerMove: move,
      onPointerUp: up,
      onPointerCancel: stop,
      onContextMenu: (e) => e.preventDefault(),
      onKeyDown: (e) => {
        const to = e.key === "ArrowUp" ? i - 1 : e.key === "ArrowDown" ? i + 1 : -1;
        if (to >= 0 && to < items.length) { e.preventDefault(); place(i, to); }
      },
      style: { display: "flex", flexDirection: "column", gap: 3, padding: "12px 8px", background: "none", border: "none", cursor: "grab", touchAction: "none" }
    }, [0, 1, 2].map((k) => h("span", { key: k, style: { width: 16, height: 2, borderRadius: 2, background: mine ? "#E86F1C" : "#B9BFCC" } })));
    return h("div", { key: c.id, style: {
      position: "relative",
      zIndex: mine ? 2 : 1,
      padding: "8px 8px",
      background: "#fff",
      borderRadius: mine ? 16 : i === 0 ? "17px 17px 0 0" : i === items.length - 1 ? "0 0 17px 17px" : 0,
      borderTop: i && !mine ? "1px solid #F0F1F5" : "none",
      outline: mine ? "2px solid #E86F1C" : "none",
      boxShadow: mine ? "0 14px 28px rgba(28,31,48,0.3)" : "none",
      transform: mine ? `translateY(${drag.dy}px) scale(1.03)` : `translateY(${shift}px)`,
      transition: drag && !mine ? "transform 0.15s" : "none"
    } }, renderRow(c, handle));
  }));
}
function DonutChart({ data, onSelect, size = 240, innerRadius = 62, outerRadius = 96, gap = 2, rounded, children }) {
  const cx = size / 2;
  const cy = size / 2;
  const total = data.reduce((sum, d) => sum + d.total, 0) || 1;
  const toXY = (r, deg) => {
    const rad = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const thick = 22;
  const mid = outerRadius - thick / 2;
  const cap = thick / 2 / mid * 180 / Math.PI;
  const soft = rounded && data.length > 1 && data.every((d) => d.total / total * 360 > 2 * cap + 6);
  let angle = 0;
  const slices = data.map((d) => {
    const sweep = d.total / total * 360;
    const start = angle + gap / 2;
    const end = angle + sweep - gap / 2;
    angle += sweep;
    if (soft) {
      const a = start - gap / 2 + cap + 2.5, b = end + gap / 2 - cap - 2.5;
      const [ax, ay] = toXY(mid, a), [bx, by] = toXY(mid, b);
      return React.createElement("path", { key: d.id, d: `M${ax},${ay} A${mid},${mid} 0 ${b - a > 180 ? 1 : 0} 1 ${bx},${by}`, fill: "none", stroke: d.color, strokeWidth: thick, strokeLinecap: "round", onClick: () => onSelect && onSelect(d.id), style: { cursor: "pointer", outline: "none" } });
    }
    if (end <= start) return null;
    const large = end - start > 180 ? 1 : 0;
    const [x1, y1] = toXY(outerRadius, start);
    const [x2, y2] = toXY(outerRadius, end);
    const [x3, y3] = toXY(innerRadius, end);
    const [x4, y4] = toXY(innerRadius, start);
    const path = `M${x1},${y1} A${outerRadius},${outerRadius} 0 ${large} 1 ${x2},${y2} L${x3},${y3} A${innerRadius},${innerRadius} 0 ${large} 0 ${x4},${y4} Z`;
    return /* @__PURE__ */ React.createElement(
      "path",
      {
        key: d.id,
        d: path,
        fill: d.color,
        onClick: () => onSelect && onSelect(d.id),
        style: { cursor: "pointer", outline: "none" }
      }
    );
  });
  return /* @__PURE__ */ React.createElement("div", { style: { position: "relative", width: size, height: size, maxWidth: "100%", margin: "0 auto" } }, /* @__PURE__ */ React.createElement("svg", { width: "100%", height: "100%", viewBox: `0 0 ${size} ${size}`, style: { display: "block" } }, slices), /* @__PURE__ */ React.createElement("div", { style: { position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" } }, children));
}
function CatIconOrEmoji({ c, size, color }) {
  if (typeof c.icon === "string" && (c.icon.startsWith("img:") || EMOJI_ICONS[c.icon])) {
    const px = Math.round(size * 1.2);
    const src = c.icon.startsWith("img:") ? ICON_DATA[c.icon.slice(4)] : EMOJI_ICONS[c.icon];
    if (!src) return /* @__PURE__ */ React.createElement("span", { style: { fontSize: size } }, "\u{1F3F7}\uFE0F");
    return /* @__PURE__ */ React.createElement(
      "img",
      {
        src,
        alt: "",
        width: px,
        height: px,
        draggable: false,
        style: { width: px, height: px, objectFit: "contain", display: "block", flexShrink: 0 }
      }
    );
  }
  return /* @__PURE__ */ React.createElement("span", { style: { fontSize: size } }, c.icon);
}
const CUSTOM_ICON_CHOICES = ["\u{1F37D}\uFE0F", "\u{1F697}", "\u{1F3E0}", "\u{1F6D2}", "\u{1F357}", "\u{1F48A}", "\u{1F389}", "\u{1F4DA}", "\u{1F6CD}\uFE0F", "\u25A6", "\u26FD", "\u{1FA7A}", "\u{1F354}", "\u{1F58A}\uFE0F", "\u{1FA99}"];
const PICTURE_ICON_CHOICES = Array.from({ length: 90 }, (_, i) => `img:ic${String(i + 1).padStart(2, "0")}`);
function useVisualViewportBox(active) {
  const [box, setBox] = useState(null);
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!active || !vv) {
      setBox(null);
      return void 0;
    }
    const update = () => setBox({ top: vv.offsetTop, height: vv.height });
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      setBox(null);
    };
  }, [active]);
  return box;
}
const ICON_CHOICES = ["🍽️", "🚗", "🏠", "🛒", "🍗", "💊", "🎉", "📚", "🛍️", "▦", "⛽", "🩺", "🍔", "🖊️", "🪙", "img:ic01", "img:ic02", "img:ic03", "img:ic06", "img:ic07", "img:ic10", "img:ic11", "img:ic12", "img:ic13", "img:ic14", "img:ic15", "img:ic16", "img:ic17", "img:ic18", "img:ic19", "img:ic21", "img:ic22", "img:ic23", "img:ic25", "img:ic27", "img:ic28", "img:ic29", "img:ic30", "img:ic32", "img:ic33", "img:ic34", "img:ic35", "img:ic36", "img:ic37", "img:ic39", "img:ic41", "img:ic45", "img:ic46", "img:ic48", "img:ic49", "img:ic51", "img:ic52", "img:ic53", "img:ic54", "img:ic56", "img:ic57", "img:ic58", "img:ic59", "img:ic60", "img:ic61", "img:ic62", "img:ic64", "img:ic65", "img:ic66", "img:ic67", "img:ic68", "img:ic69", "img:ic70", "img:ic71", "img:ic73", "img:ic74", "img:ic75", "img:ic80", "img:ic82", "img:ic83", "img:ic87", "img:ic88", "img:ic90"];
function IconPickerGrid({ value, onChange, accent, extra }) {
  // A category saved with an icon that is no longer offered keeps it as the first choice.
  const list = extra && !ICON_CHOICES.includes(extra) ? [extra, ...ICON_CHOICES] : ICON_CHOICES;
  return React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, padding: 2, marginBottom: 10 } }, list.map((icon) => React.createElement("button", { type: "button", key: icon, onClick: () => onChange(icon), "aria-pressed": value === icon, style: { height: 48, minWidth: 0, padding: 0, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", border: value === icon ? `2px solid ${accent}` : "1px solid #E4E7ED", background: value === icon ? `${accent}1a` : "#fff" } }, React.createElement(CatIconOrEmoji, { c: { icon }, size: 22 }))));
}
function PatternPad({ onComplete, accentColor, errorColor, errorPulse }) {
  const [path, setPath] = useState([]);
  const [pos, setPos] = useState(null);
  const padRef = useRef(null);
  const draggingRef = useRef(false);
  const SIZE = 260;
  const PAD = 40;
  const STEP = (SIZE - PAD * 2) / 2;
  function dotCenter(i) {
    const row = Math.floor(i / 3);
    const col = i % 3;
    return { x: PAD + col * STEP, y: PAD + row * STEP };
  }
  function pointFromEvent(e) {
    const rect = padRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) / rect.width * SIZE, y: (clientY - rect.top) / rect.height * SIZE };
  }
  function nearestDot(pt) {
    for (let i = 0; i < 9; i++) {
      const c = dotCenter(i);
      if (Math.hypot(c.x - pt.x, c.y - pt.y) < 26) return i;
    }
    return null;
  }
  function handleStart(e) {
    e.preventDefault();
    draggingRef.current = true;
    const pt = pointFromEvent(e);
    const hit = nearestDot(pt);
    setPath(hit != null ? [hit] : []);
    setPos(pt);
  }
  function handleMove(e) {
    if (!draggingRef.current) return;
    e.preventDefault();
    const pt = pointFromEvent(e);
    setPos(pt);
    const hit = nearestDot(pt);
    setPath((prev) => hit != null && !prev.includes(hit) ? [...prev, hit] : prev);
  }
  function handleEnd() {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setPos(null);
    onComplete(path);
    setPath([]);
  }
  const color = errorPulse ? errorColor : accentColor;
  return /* @__PURE__ */ React.createElement(
    "svg",
    {
      ref: padRef,
      width: SIZE,
      height: SIZE,
      viewBox: `0 0 ${SIZE} ${SIZE}`,
      style: { touchAction: "none", userSelect: "none" },
      onMouseDown: handleStart,
      onMouseMove: handleMove,
      onMouseUp: handleEnd,
      onMouseLeave: handleEnd,
      onTouchStart: handleStart,
      onTouchMove: handleMove,
      onTouchEnd: handleEnd
    },
    path.length > 1 && /* @__PURE__ */ React.createElement(
      "polyline",
      {
        points: path.map((i) => {
          const c = dotCenter(i);
          return `${c.x},${c.y}`;
        }).join(" "),
        fill: "none",
        stroke: color,
        strokeWidth: "4",
        strokeLinecap: "round",
        strokeLinejoin: "round"
      }
    ),
    path.length > 0 && pos && /* @__PURE__ */ React.createElement(
      "line",
      {
        x1: dotCenter(path[path.length - 1]).x,
        y1: dotCenter(path[path.length - 1]).y,
        x2: pos.x,
        y2: pos.y,
        stroke: color,
        strokeWidth: "4",
        strokeLinecap: "round"
      }
    ),
    Array.from({ length: 9 }).map((_, i) => {
      const c = dotCenter(i);
      const active = path.includes(i);
      return /* @__PURE__ */ React.createElement("g", { key: i }, /* @__PURE__ */ React.createElement("circle", { cx: c.x, cy: c.y, r: "22", fill: "none", stroke: active ? color : "#D8DCE3", strokeWidth: "2" }), /* @__PURE__ */ React.createElement("circle", { cx: c.x, cy: c.y, r: active ? 9 : 6, fill: active ? color : "#C7CCD6" }));
    })
  );
}
const CUSTOM_COLOR_PALETTE = ["#EF6C00", "#00897B", "#5E35B1", "#3949AB", "#C0CA33", "#D81B60", "#00ACC1", "#6D4C41"];
const MONTH_NAMES = {
  ar: ["\u064A\u0646\u0627\u064A\u0631", "\u0641\u0628\u0631\u0627\u064A\u0631", "\u0645\u0627\u0631\u0633", "\u0623\u0628\u0631\u064A\u0644", "\u0645\u0627\u064A\u0648", "\u064A\u0648\u0646\u064A\u0648", "\u064A\u0648\u0644\u064A\u0648", "\u0623\u063A\u0633\u0637\u0633", "\u0633\u0628\u062A\u0645\u0628\u0631", "\u0623\u0643\u062A\u0648\u0628\u0631", "\u0646\u0648\u0641\u0645\u0628\u0631", "\u062F\u064A\u0633\u0645\u0628\u0631"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
};
const WEEKDAY_NAMES = {
  ar: ["\u0627\u0644\u0623\u062D\u062F", "\u0627\u0644\u0627\u062B\u0646\u064A\u0646", "\u0627\u0644\u062B\u0644\u0627\u062B\u0627\u0621", "\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621", "\u0627\u0644\u062E\u0645\u064A\u0633", "\u0627\u0644\u062C\u0645\u0639\u0629", "\u0627\u0644\u0633\u0628\u062A"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
};
const APP_VERSION = 108;
const CURRENCIES = [
  { code: "EGP", ar: "\u062C\u0646\u064A\u0647 \u0645\u0635\u0631\u064A", en: "Egyptian Pound" },
  { code: "USD", ar: "\u062F\u0648\u0644\u0627\u0631 \u0623\u0645\u0631\u064A\u0643\u064A", en: "US Dollar" },
  { code: "SAR", ar: "\u0631\u064A\u0627\u0644 \u0633\u0639\u0648\u062F\u064A", en: "Saudi Riyal" },
  { code: "KWD", ar: "\u062F\u064A\u0646\u0627\u0631 \u0643\u0648\u064A\u062A\u064A", en: "Kuwaiti Dinar" },
  { code: "AED", ar: "\u062F\u0631\u0647\u0645 \u0625\u0645\u0627\u0631\u0627\u062A\u064A", en: "UAE Dirham" }
];
const THEME_COLORS = {
  orange: { name: { ar: "داكن فاخر", en: "Luxury Dark" }, from: "#2A2E43", to: "#1C1F30", accent: "#E8701A", soft: "rgba(28,31,48,0.35)", gaugeDark: "#FF8A2A", nav: "#1C1F30" },
  royal: { name: { ar: "بنفسجي ملكي", en: "Royal Purple" }, from: "#4C3A8F", to: "#2E2160", accent: "#6A4FC4", soft: "rgba(106,79,196,0.35)", gaugeDark: "#C9B8FF", nav: "#2E2160" },
  teal: { name: { ar: "تركواز عصري", en: "Teal" }, from: "#0F766E", to: "#0C4A45", accent: "#0F766E", soft: "rgba(15,118,110,0.35)", gaugeDark: "#7FF0DC", nav: "#0C4A45" },
  bank: { name: { ar: "أزرق بنكي", en: "Bank Blue" }, from: "#1D4ED8", to: "#1E3A8A", accent: "#1D4ED8", soft: "rgba(29,78,216,0.35)", gaugeDark: "#BFDBFE", nav: "#1E3A8A" },
  slate: { name: { ar: "رمادي أنيق", en: "Slate" }, from: "#374151", to: "#1F2937", accent: "#475569", soft: "rgba(71,85,105,0.35)", gaugeDark: "#E2E8F0", nav: "#1F2937" },
  brick: { name: { ar: "طوبي دافي", en: "Brick" }, from: "#A04A36", to: "#6E2E22", accent: "#A8472F", soft: "rgba(168,71,47,0.35)", gaugeDark: "#FFCDB6", nav: "#6E2E22" },
  rose: { name: { ar: "وردي هادي", en: "Rose" }, from: "#8F3661", to: "#5E1F3E", accent: "#9D3C6A", soft: "rgba(157,60,106,0.35)", gaugeDark: "#FFC2DC", nav: "#5E1F3E" }
};
const TXT = {
  ar: {
    totalBalance: "\u0627\u0644\u0631\u0635\u064A\u062F \u0627\u0644\u0645\u062A\u0628\u0642\u064A",
    expense: "\u0645\u0635\u0631\u0648\u0641",
    income: "\u062F\u062E\u0644",
    search: "\u0627\u0644\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0645\u0639\u0627\u0645\u0644\u0627\u062A",
    noTxBefore: "\u0644\u0625\u0636\u0627\u0641\u0629 \u0645\u0639\u0627\u0645\u0644\u0629 \u0627\u0636\u063A\u0637",
    noTxAfter: "",
    resetAll: "\u0627\u0645\u0633\u062D \u0643\u0644 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A",
    resetConfirm: "\u0645\u062A\u0623\u0643\u062F\u061F \u0627\u0644\u062D\u0631\u0643\u0629 \u062F\u064A \u0645\u0634 \u0647\u062A\u0631\u062C\u0639.",
    yesReset: "\u0622\u0647\u060C \u0627\u0645\u0633\u062D",
    noReset: "\u0644\u0623",
    planner: "\u0627\u0644\u0645\u062E\u0637\u0637",
    schedule: "\u062C\u062F\u0648\u0644",
    debt: "\u062F\u064A\u0646",
    home: "\u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629",
    plannerTitle: "\u0645\u062E\u0637\u0637 \u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062A",
    noExpensesMonth: "\u0644\u0633\u0647 \u0645\u0641\u064A\u0634 \u0645\u0635\u0631\u0648\u0641\u0627\u062A \u0641\u064A \u0627\u0644\u0634\u0647\u0631 \u062F\u0647.",
    addExpense: "\u0623\u0636\u0641 \u0627\u0644\u0645\u0635\u0631\u0648\u0641",
    addIncome: "\u0623\u0636\u0641 \u0627\u0644\u062F\u062E\u0644",
    saving: "\u0628\u064A\u062D\u0641\u0638...",
    amountPlaceholder: "\u0627\u0644\u0645\u0628\u0644\u063A",
    notePlaceholder: "\u0645\u0644\u0627\u062D\u0638\u0629 (\u0627\u062E\u062A\u064A\u0627\u0631\u064A)",
    amountErr: "\u0627\u0643\u062A\u0628 \u0645\u0628\u0644\u063A \u0635\u062D\u064A\u062D \u0623\u0643\u0628\u0631 \u0645\u0646 \u0635\u0641\u0631",
    loading: "\u0628\u064A\u062A\u062D\u0645\u0651\u0644...",
    loadErr: "\u0645\u0634 \u0642\u0627\u062F\u0631 \u0623\u0641\u062A\u062D \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062D\u0641\u0648\u0638\u0629",
    language: "\u0627\u0644\u0644\u063A\u0629",
    settings: "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",
    appColor: "\u0644\u0648\u0646 \u0627\u0644\u062A\u0637\u0628\u064A\u0642",
    arabic: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
    english: "English",
    backup: "\u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629",
    backupHint: "\u0646\u0632\u0651\u0644 \u0646\u0633\u062E\u0629 \u0645\u0646 \u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643",
    restoreBackup: "\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629",
    restoreHint: "\u0631\u062C\u0651\u0639 \u0628\u064A\u0627\u0646\u0627\u062A\u0643 \u0645\u0646 \u0645\u0644\u0641 \u0646\u0632\u0651\u0644\u062A\u0647 \u0642\u0628\u0644 \u0643\u062F\u0647",
    restoreSuccess: "\u062A\u0645 \u0627\u0633\u062A\u0631\u062C\u0627\u0639 \u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0628\u0646\u062C\u0627\u062D",
    restoreError: "\u0627\u0644\u0645\u0644\u0641 \u062F\u0647 \u0645\u0634 \u0646\u0633\u062E\u0629 \u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0635\u062D\u064A\u062D\u0629",
    incomeListTitle: "\u0627\u0644\u062F\u062E\u0644",
    noIncomeMonth: "\u0644\u0633\u0647 \u0645\u0641\u064A\u0634 \u062F\u062E\u0644 \u0645\u0633\u062C\u0644 \u0641\u064A \u0627\u0644\u0634\u0647\u0631 \u062F\u0647.",
    currency: "\u0627\u0644\u0639\u0645\u0644\u0629",
    newCategory: "\u0625\u0636\u0627\u0641\u0629 \u0641\u0626\u0629",
    newCategoryName: "\u0627\u0633\u0645 \u0627\u0644\u0641\u0626\u0629",
    newCategorySave: "\u0625\u0636\u0627\u0641\u0629",
    cancel: "\u0625\u0644\u063A\u0627\u0621",
    save: "\u062D\u0641\u0638",
    manageCategories: "\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0641\u0626\u0627\u062A",
    editCategory: "\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0641\u0626\u0629",
    renameCategory: "\u062A\u0639\u062F\u064A\u0644 \u0627\u0644\u0627\u0633\u0645",
    deleteCategory: "\u062D\u0630\u0641",
    calculator: "\u0627\u0644\u062D\u0627\u0633\u0628\u0629",
    useAsAmount: "\u0627\u0633\u062A\u062E\u062F\u0627\u0645 \u0643\u0645\u0628\u0644\u063A",
    categoryErr: "\u0627\u062E\u062A\u0627\u0631 \u0627\u0644\u0641\u0626\u0629 \u0627\u0644\u0623\u0648\u0644",
    moreIcons: "\u0623\u064A\u0642\u0648\u0646\u0627\u062A \u0623\u062E\u0631\u0649",
    plannerTotalExpense: "\u0627\u0644\u0645\u0635\u0631\u0648\u0641 \u0627\u0644\u0643\u0644\u064A",
    plannerRemaining: "\u0627\u0644\u0645\u062A\u0628\u0642\u064A",
    deleteCategoryConfirm: "\u0645\u062A\u0623\u0643\u062F \u0625\u0646\u0643 \u0639\u0627\u064A\u0632 \u062A\u062D\u0630\u0641 \u0627\u0644\u0641\u0626\u0629 \u062F\u064A\u061F \u0627\u0644\u0645\u0639\u0627\u0645\u0644\u0627\u062A \u0627\u0644\u0642\u062F\u064A\u0645\u0629 \u0647\u062A\u0641\u0636\u0644 \u0632\u064A \u0645\u0627 \u0647\u064A.",
    detailCategory: "\u0641\u0626\u0629",
    detailAmount: "\u0645\u0642\u062F\u0627\u0631",
    detailDate: "\u062A\u0627\u0631\u064A\u062E",
    detailNote: "\u0645\u0644\u0627\u062D\u0638\u0629",
    today: "\u0627\u0644\u064A\u0648\u0645",
    edit: "\u062A\u0639\u062F\u064A\u0644",
    saveChanges: "\u0627\u062D\u0641\u0638 \u0627\u0644\u062A\u0639\u062F\u064A\u0644",
    noNote: "\u0628\u062F\u0648\u0646 \u0645\u0644\u0627\u062D\u0638\u0629",
    monthStart: "\u064A\u0648\u0645 \u0627\u0644\u0631\u0627\u062A\u0628 \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A",
    monthStartHint: "\u062A\u0642\u062F\u0631 \u062A\u0638\u0628\u0637 \u064A\u0648\u0645 \u0645\u062E\u062A\u0644\u0641 \u0644\u0623\u064A \u0634\u0647\u0631 \u0628\u0630\u0627\u062A\u0647 \u0645\u0646 \u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629. \u0627\u0644\u0631\u0635\u064A\u062F \u0627\u0644\u0645\u062A\u0628\u0642\u064A \u0628\u064A\u062A\u0631\u062D\u0651\u0644 \u062A\u0644\u0642\u0627\u0626\u064A \u0644\u0644\u0641\u062A\u0631\u0629 \u0627\u0644\u062C\u062F\u064A\u062F\u0629",
    paydayForPeriod: "\u064A\u0648\u0645 \u0627\u0644\u0631\u0627\u062A\u0628 \u0644\u0644\u0641\u062A\u0631\u0629 \u062F\u064A",
    resetPayday: "\u0631\u062C\u0648\u0639 \u0644\u0644\u064A\u0648\u0645 \u0627\u0644\u0627\u0641\u062A\u0631\u0627\u0636\u064A",
    customizePayday: "\u062A\u062E\u0635\u064A\u0635 \u064A\u0648\u0645 \u0627\u0644\u0631\u0627\u062A\u0628 \u0644\u0643\u0644 \u0634\u0647\u0631",
    customizePaydayHint: "\u0627\u062E\u062A\u0627\u0631 \u0627\u0644\u0634\u0647\u0631 \u0648\u062D\u062F\u062F \u0627\u0644\u064A\u0648\u0645 \u0627\u0644\u0644\u064A \u0628\u064A\u0646\u0632\u0644 \u0641\u064A\u0647 \u0631\u0627\u062A\u0628\u0643",
    defaultBadge: "\u0627\u0641\u062A\u0631\u0627\u0636\u064A",
    showMonthsList: "\u0639\u0631\u0636 \u0627\u0644\u0634\u0647\u0648\u0631",
    hideMonthsList: "\u0625\u062E\u0641\u0627\u0621 \u0627\u0644\u0634\u0647\u0648\u0631",
    notifications: "\u0627\u0644\u062A\u0646\u0628\u064A\u0647\u0627\u062A",
    appLock: "\u0642\u0641\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642",
    appLockHint: "\u0627\u0637\u0644\u0628 \u0646\u0645\u0637 \u0623\u0648 \u0628\u0635\u0645\u0629 \u0643\u0644 \u0645\u0627 \u062A\u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642",
    setPatternTitle: "\u0627\u0631\u0633\u0645 \u0646\u0645\u0637 \u0627\u0644\u0642\u0641\u0644",
    confirmPatternTitle: "\u0623\u0639\u062F \u0631\u0633\u0645 \u0627\u0644\u0646\u0645\u0637 \u0644\u0644\u062A\u0623\u0643\u064A\u062F",
    patternTooShort: "\u0644\u0627\u0632\u0645 \u062A\u0648\u0635\u0644 \u0664 \u0646\u0642\u0637 \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644",
    patternMismatch: "\u0627\u0644\u0646\u0645\u0637 \u0645\u0634 \u0645\u062A\u0637\u0627\u0628\u0642\u060C \u062D\u0627\u0648\u0644 \u062A\u0627\u0646\u064A",
    unlockTitle: "\u0627\u0631\u0633\u0645 \u0627\u0644\u0646\u0645\u0637 \u0644\u0641\u062A\u062D \u0627\u0644\u062A\u0637\u0628\u064A\u0642",
    wrongPattern: "\u0646\u0645\u0637 \u063A\u0644\u0637\u060C \u062D\u0627\u0648\u0644 \u062A\u0627\u0646\u064A",
    useFingerprint: "\u0627\u0633\u062A\u062E\u062F\u0645 \u0627\u0644\u0628\u0635\u0645\u0629",
    addFingerprintQ: "\u062A\u062D\u0628 \u062A\u0636\u064A\u0641 \u0641\u062A\u062D \u0628\u0627\u0644\u0628\u0635\u0645\u0629 \u0643\u0645\u0627\u0646\u061F",
    fingerprintAdded: "\u062A\u0645 \u062A\u0641\u0639\u064A\u0644 \u0627\u0644\u0628\u0635\u0645\u0629",
    skip: "\u062A\u062E\u0637\u064A",
    tryAgain: "\u062D\u0627\u0648\u0644 \u062A\u0627\u0646\u064A",
    disableLockConfirm: "\u0645\u062A\u0623\u0643\u062F \u0639\u0627\u064A\u0632 \u062A\u0634\u064A\u0644 \u0642\u0641\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u061F",
    more: "\u0627\u0644\u0645\u0632\u064A\u062F",
    schedules: "\u062C\u062F\u0627\u0648\u0644",
    tabCurrent: "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u062D\u0627\u0644\u064A",
    tabPast: "\u0627\u0644\u0634\u0647\u0648\u0631 \u0627\u0644\u0645\u0627\u0636\u064A\u0629",
    tabYears: "\u0627\u0644\u0633\u0646\u0648\u0627\u062A",
    tabCustom: "\u0645\u062E\u0635\u0635",
    tabFacts: "\u062D\u0642\u0627\u0626\u0642 \u0645\u0627\u0644\u064A\u0629",
    fromDate: "\u0645\u0646",
    toDate: "\u0625\u0644\u0649",
    factAllExpense: "\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0635\u0631\u0648\u0641\u0627\u062A",
    factAllIncome: "\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u062F\u062E\u0644",
    factAvgMonthly: "\u0645\u062A\u0648\u0633\u0637 \u0627\u0644\u0635\u0631\u0641 \u0627\u0644\u0634\u0647\u0631\u064A",
    factTopCategory: "\u0623\u0643\u062A\u0631 \u0641\u0626\u0629 \u0635\u0631\u0641 \u0639\u0644\u064A\u0647\u0627",
    factTxCount: "\u0639\u062F\u062F \u0627\u0644\u0645\u0639\u0627\u0645\u0644\u0627\u062A",
    daysLeftLast: "\u0627\u0644\u0646\u0647\u0627\u0631\u062F\u0629 \u0622\u062E\u0631 \u064A\u0648\u0645 \u0642\u0628\u0644 \u0627\u0644\u0631\u0627\u062A\u0628",
    daysLeftTwo: "\u064A\u0648\u0645\u064A\u0646 \u0645\u062A\u0628\u0642\u064A\u064A\u0646 \u0644\u062D\u062F \u0627\u0644\u0631\u0627\u062A\u0628",
    daysLeftFew: "\u0645\u062A\u0628\u0642\u064A {n} \u0623\u064A\u0627\u0645 \u0644\u062D\u062F \u0627\u0644\u0631\u0627\u062A\u0628",
    daysLeftMany: "\u0645\u062A\u0628\u0642\u064A {n} \u064A\u0648\u0645 \u0644\u062D\u062F \u0627\u0644\u0631\u0627\u062A\u0628"
  },
  en: {
    totalBalance: "Remaining Balance",
    expense: "Expense",
    income: "Income",
    search: "Search transactions",
    noTxBefore: "Tap",
    noTxAfter: "to add a transaction",
    resetAll: "Clear all data",
    resetConfirm: "Are you sure? This can't be undone.",
    yesReset: "Yes, clear",
    noReset: "No",
    planner: "Planner",
    schedule: "Schedule",
    debt: "Debts",
    home: "Home",
    plannerTitle: "Expense Breakdown",
    noExpensesMonth: "No expenses this month yet.",
    addExpense: "Add Expense",
    addIncome: "Add Income",
    saving: "Saving...",
    amountPlaceholder: "Amount",
    notePlaceholder: "Note (optional)",
    amountErr: "Enter a valid amount greater than zero",
    loading: "Loading...",
    loadErr: "Couldn't load saved data",
    language: "Language",
    settings: "Settings",
    appColor: "App Color",
    arabic: "\u0627\u0644\u0639\u0631\u0628\u064A\u0629",
    english: "English",
    backup: "Backup",
    backupHint: "Download a copy of your data to your device",
    restoreBackup: "Restore backup",
    restoreHint: "Bring back your data from a file you downloaded before",
    restoreSuccess: "Data restored successfully",
    restoreError: "This isn't a valid backup file",
    incomeListTitle: "Income",
    noIncomeMonth: "No income recorded this month yet.",
    currency: "Currency",
    newCategory: "Add category",
    newCategoryName: "Category name",
    newCategorySave: "Add",
    cancel: "Cancel",
    save: "Save",
    manageCategories: "Edit categories",
    editCategory: "Edit category",
    renameCategory: "Rename",
    deleteCategory: "Delete",
    calculator: "Calculator",
    useAsAmount: "Use as amount",
    categoryErr: "Please choose a category",
    moreIcons: "More icons",
    plannerTotalExpense: "Total expenses",
    plannerRemaining: "Remaining",
    deleteCategoryConfirm: "Delete this category? Past transactions will keep showing it.",
    detailCategory: "Category",
    detailAmount: "Amount",
    detailDate: "Date",
    detailNote: "Note",
    today: "Today",
    edit: "Edit",
    saveChanges: "Save changes",
    noNote: "No note",
    monthStart: "Default payday",
    monthStartHint: "You can set a different payday for any specific month from the Home screen. Remaining balance rolls over automatically",
    paydayForPeriod: "Payday for this period",
    resetPayday: "Reset to default",
    customizePayday: "Customize payday per month",
    customizePaydayHint: "Pick a month and choose the day your salary lands on",
    defaultBadge: "Default",
    showMonthsList: "Show months",
    hideMonthsList: "Hide months",
    notifications: "Notifications",
    appLock: "App Lock",
    appLockHint: "Require a pattern or fingerprint every time you open the app",
    setPatternTitle: "Draw a lock pattern",
    confirmPatternTitle: "Redraw the pattern to confirm",
    patternTooShort: "Connect at least 4 dots",
    patternMismatch: "Pattern doesn't match, try again",
    unlockTitle: "Draw your pattern to unlock",
    wrongPattern: "Wrong pattern, try again",
    useFingerprint: "Use fingerprint",
    addFingerprintQ: "Also add fingerprint unlock?",
    fingerprintAdded: "Fingerprint enabled",
    skip: "Skip",
    tryAgain: "Try again",
    disableLockConfirm: "Are you sure you want to remove the app lock?",
    more: "More",
    schedules: "Schedules",
    tabCurrent: "Current month",
    tabPast: "Past months",
    tabYears: "Years",
    tabCustom: "Custom",
    tabFacts: "Financial facts",
    fromDate: "From",
    toDate: "To",
    factAllExpense: "Total expenses",
    factAllIncome: "Total income",
    factAvgMonthly: "Avg. monthly spend",
    factTopCategory: "Top spending category",
    factTxCount: "Transactions count",
    daysLeftLast: "Last day before payday",
    daysLeftTwo: "2 days left until payday",
    daysLeftFew: "{n} days left until payday",
    daysLeftMany: "{n} days left until payday"
  }
};
function lerpColor(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = a >> 16 & 255, ag = a >> 8 & 255, ab = a & 255;
  const br = b >> 16 & 255, bg = b >> 8 & 255, bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}
function fmt(n) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(n));
}
function todayStr() {
  const d = /* @__PURE__ */ new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function parseDateStr(str) {
  const [y, m, d] = String(str).split("-").map(Number);
  return { year: y, month: (m || 1) - 1, day: d || 1 };
}
function addDaysToStr(str, delta) {
  const { year, month, day } = parseDateStr(str);
  const d = new Date(year, month, day + delta);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function daysInMonthTop(y, m) {
  return new Date(y, m + 1, 0).getDate();
}
function formatTxDate(dateStr, language) {
  if (dateStr === todayStr()) return TXT[language].today;
  const { year, month, day } = parseDateStr(dateStr);
  const weekday = WEEKDAY_NAMES[language][new Date(year, month, day).getDay()];
  return `${weekday} ${day}-${month + 1}-${year}`;
}
function resolvePayday(year, month, defaultDay, overrides) {
  const key = `${year}-${month}`;
  const raw = overrides && overrides[key] != null ? overrides[key] : defaultDay;
  return Math.min(Math.max(1, raw), daysInMonthTop(year, month));
}
function getCurrentPeriodMonth(defaultDay, overrides) {
  const t = parseDateStr(todayStr());
  const startDayThisMonth = resolvePayday(t.year, t.month, defaultDay, overrides);
  if (t.day >= startDayThisMonth) return { year: t.year, month: t.month };
  let m = t.month - 1;
  let y = t.year;
  if (m < 0) {
    m = 11;
    y -= 1;
  }
  return { year: y, month: m };
}
function formatPeriodLabel(range, language) {
  const start = parseDateStr(range.startStr);
  const lastDayStr = addDaysToStr(range.endStr, -1);
  const end = parseDateStr(lastDayStr);
  const names = MONTH_NAMES[language];
  const startLabel = `${start.day} ${names[start.month]}`;
  const endLabel = start.year !== end.year ? `${end.day} ${names[end.month]} ${end.year}` : `${end.day} ${names[end.month]}`;
  return `${startLabel} \u2013 ${endLabel}`;
}
function toWesternDigits(str) {
  return String(str).replace(/[٠-٩۰-۹]/g, (d) => {
    const arabicIndic = "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669";
    const extArabicIndic = "\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9";
    let i = arabicIndic.indexOf(d);
    if (i > -1) return String(i);
    i = extArabicIndic.indexOf(d);
    if (i > -1) return String(i);
    return d;
  });
}
function parseAmount(str) {
  return parseFloat(toWesternDigits(str).replace(/,/g, "."));
}
function HomeExpenses() {
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [language, setLanguage] = useState("ar");
  const [themeColor, setThemeColor] = useState("orange");
  const [lastBackup, setLastBackup] = React.useState(() => { try { return localStorage.getItem("masroufat-last-backup") || ""; } catch (e) { return ""; } });
  const [showMore, setShowMore] = React.useState(false);
  const [extra, setExtra] = React.useState({ commits: [], debts: [] });
  React.useEffect(() => {
    window.storage.get("extra", false).then((r) => { if (r && r.value) setExtra(cleanExtra(JSON.parse(r.value))); }).catch(() => {});
  }, []);
  const [navPick, setNavPick] = React.useState(null);
  const [showToday, setShowToday] = React.useState(false);
  const [settingsPage, setSettingsPage] = React.useState(null);
  const [reportOffset, setReportOffset] = React.useState(0);
  const [reportAuto, setReportAuto] = React.useState(() => { try { return localStorage.getItem("masroufat-report-auto") === "1"; } catch (e) { return false; } });
  const [reportSeen, setReportSeen] = React.useState(() => { try { return localStorage.getItem("masroufat-report-seen") || ""; } catch (e) { return ""; } });
  const [compactCard, setCompactCard] = React.useState(false);
  const [cardGap, setCardGap] = React.useState(0);
  const cardRef = React.useRef(null);
  const cardSize = React.useRef({ height: 0 });
  const cardAnchor = React.useRef(null);
  const headerRef = React.useRef(null);
  const [headerH, setHeaderH] = React.useState(64);
  React.useEffect(() => {
    const onScroll = () => {
      const el = cardRef.current;
      if (!el) return;
      const y = window.scrollY;
      if (headerRef.current) setHeaderH(headerRef.current.offsetHeight);
      if (y <= 4) {
        setCompactCard(false);
        return;
      }
      if (el.dataset.compact === "1") return;
      const anchor = cardAnchor.current;
      if (anchor && anchor.getBoundingClientRect().top < (headerRef.current ? headerRef.current.offsetHeight : 64) - 24) {
        cardSize.current.height = Math.max(cardSize.current.height, el.offsetHeight);
        setCompactCard(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  React.useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // While the card animates, the spacer fills exactly what the card gave up, so the page never jumps.
    const ro = new ResizeObserver(() => {
      const full = cardSize.current.height;
      if (full) setCardGap(Math.max(0, full - el.offsetHeight));
    });
    ro.observe(el);
    return () => ro.disconnect();
  });
  const [showMenu, setShowMenu] = useState(false);
  const [monthStartDay, setMonthStartDay] = useState(1);
  const [paydayOverrides, setPaydayOverrides] = useState({});
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [currency, setCurrency] = useState("EGP");
  const [customCategories, setCustomCategories] = useState([]);
  const [categoryOverrides, setCategoryOverrides] = useState({});
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const editCatViewport = useVisualViewportBox(editingCategoryId != null);
  const [categoryNameDraft, setCategoryNameDraft] = useState("");
  const [categoryIconDraft, setCategoryIconDraft] = useState("");
  const [categoryOrder, setCategoryOrder] = useState([]);
  const [confirmDeleteCategoryId, setConfirmDeleteCategoryId] = useState(null);
  const [showNewCategoryForm, setShowNewCategoryForm] = useState(false);
  const newCatViewport = useVisualViewportBox(showNewCategoryForm);
  const [newCatName, setNewCatName] = useState("");
  const [newCatIcon, setNewCatIcon] = useState(CUSTOM_ICON_CHOICES[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [appLockEnabled, setAppLockEnabled] = useState(false);
  const [appLockPattern, setAppLockPattern] = useState(null);
  const [biometricCredentialId, setBiometricCredentialId] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [lockSetupStep, setLockSetupStep] = useState(null);
  const [firstPatternDraw, setFirstPatternDraw] = useState(null);
  const [lockError, setLockError] = useState("");
  const [showDisableLockConfirm, setShowDisableLockConfirm] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState("");
  const restoreInputRef = useRef(null);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingExpenseId, setViewingExpenseId] = useState(null);
  const [viewingIncomeId, setViewingIncomeId] = useState(null);
  const [showPlanner, setShowPlanner] = useState(false);
  const [showIncomeSheet, setShowIncomeSheet] = useState(false);
  const [showBalance, setShowBalance] = useState(true);
  const [addTab, setAddTab] = useState("expense");
  const [amount, setAmount] = useState("");
  const [showCalculator, setShowCalculator] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState("0");
  const [calcPrevValue, setCalcPrevValue] = useState(null);
  const [calcOperator, setCalcOperator] = useState(null);
  const [calcWaitingForNewValue, setCalcWaitingForNewValue] = useState(false);
  const [amountError, setAmountError] = useState(false);
  const [category, setCategory] = useState(null);
  const [categoryError, setCategoryError] = useState(false);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayStr());
  const now = /* @__PURE__ */ new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [confirmReset, setConfirmReset] = useState(false);
  const [showPaydayEditor, setShowPaydayEditor] = useState(false);
  const [expandedPaydayMonth, setExpandedPaydayMonth] = useState(null);
  const [showPaydayMonthsList, setShowPaydayMonthsList] = useState(false);
  const t = TXT[language];
  const theme = THEME_COLORS[themeColor] || THEME_COLORS.orange;
  const isRtl = language === "ar";
  useEffect(() => {
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "theme-color");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "#F3F5F9");
  }, []);
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("expenses", false);
        if (res && res.value) setExpenses(JSON.parse(res.value));
      } catch (e) {
      }
      try {
        const res2 = await window.storage.get("incomes", false);
        if (res2 && res2.value) setIncomes(JSON.parse(res2.value));
      } catch (e) {
      }
      try {
        const res4 = await window.storage.get("customCategories", false);
        if (res4 && res4.value) setCustomCategories(JSON.parse(res4.value));
      } catch (e) {
      }
      try {
        const res4b = await window.storage.get("categoryOverrides", false);
        if (res4b && res4b.value) setCategoryOverrides(JSON.parse(res4b.value));
      } catch (e) {
      }
      try {
        const res4c = await window.storage.get("categoryOrder", false);
        if (res4c && res4c.value) setCategoryOrder(JSON.parse(res4c.value));
      } catch (e) {
      }
      try {
        const res3 = await window.storage.get("settings", false);
        if (res3 && res3.value) {
          const s = JSON.parse(res3.value);
          if (s.language) setLanguage(s.language);
          if (s.themeColor) setThemeColor(s.themeColor);
          const effectiveDefaultDay = s.monthStartDay || monthStartDay;
          const effectiveOverrides = s.paydayOverrides || {};
          if (s.monthStartDay) setMonthStartDay(s.monthStartDay);
          if (s.paydayOverrides) setPaydayOverrides(s.paydayOverrides);
          if (s.monthStartDay || s.paydayOverrides) {
            const cur = getCurrentPeriodMonth(effectiveDefaultDay, effectiveOverrides);
            setViewMonth(cur.month);
            setViewYear(cur.year);
          }
          if (typeof s.notificationsEnabled === "boolean") setNotificationsEnabled(s.notificationsEnabled);
          if (s.currency) setCurrency(s.currency);
          if (s.appLockEnabled && s.appLockPattern) {
            setAppLockEnabled(true);
            setAppLockPattern(s.appLockPattern);
            setBiometricCredentialId(s.biometricCredentialId || null);
            setIsLocked(true);
          }
        }
      } catch (e) {
      } finally {
        setLoading(false);
      }
    })();
  }, []);
  async function persistSettings(next) {
    try {
      await window.storage.set("settings", JSON.stringify(next), false);
    } catch (e) {
    }
  }
  function currentSettingsBase() {
    return {
      language,
      themeColor,
      monthStartDay,
      paydayOverrides,
      notificationsEnabled,
      currency,
      appLockEnabled,
      appLockPattern,
      biometricCredentialId
    };
  }
  function changeLanguage(lang) {
    setLanguage(lang);
    persistSettings({ ...currentSettingsBase(), language: lang });
  }
  function changeTheme(color) {
    setThemeColor(color);
    persistSettings({ ...currentSettingsBase(), themeColor: color });
  }
  function changeMonthStartDay(day) {
    const clamped = Math.min(31, Math.max(1, day));
    setMonthStartDay(clamped);
    persistSettings({ ...currentSettingsBase(), monthStartDay: clamped });
  }
  function setPaydayForPeriod(year, month, day) {
    const clamped = Math.min(31, Math.max(1, day));
    const key = `${year}-${month}`;
    const next = { ...paydayOverrides, [key]: clamped };
    setPaydayOverrides(next);
    persistSettings({ ...currentSettingsBase(), paydayOverrides: next });
  }
  function resetPaydayForPeriod(year, month) {
    const key = `${year}-${month}`;
    const next = { ...paydayOverrides };
    delete next[key];
    setPaydayOverrides(next);
    persistSettings({ ...currentSettingsBase(), paydayOverrides: next });
  }
  function toggleNotifications() {
    const next = !notificationsEnabled;
    setNotificationsEnabled(next);
    persistSettings({ ...currentSettingsBase(), notificationsEnabled: next });
  }
  function changeCurrency(code) {
    setCurrency(code);
    persistSettings({ ...currentSettingsBase(), currency: code });
  }
  function startEnableAppLock() {
    setFirstPatternDraw(null);
    setLockError("");
    setLockSetupStep("draw");
  }
  function requestDisableAppLock() {
    setShowDisableLockConfirm(true);
  }
  function confirmDisableAppLock() {
    setAppLockEnabled(false);
    setAppLockPattern(null);
    setBiometricCredentialId(null);
    setShowDisableLockConfirm(false);
    persistSettings({ ...currentSettingsBase(), appLockEnabled: false, appLockPattern: null, biometricCredentialId: null });
  }
  function handlePatternDrawn(sequence) {
    if (sequence.length < 4) {
      setLockError(t.patternTooShort);
      return;
    }
    setLockError("");
    if (lockSetupStep === "draw") {
      setFirstPatternDraw(sequence);
      setLockSetupStep("confirm");
    } else if (lockSetupStep === "confirm") {
      if (JSON.stringify(sequence) !== JSON.stringify(firstPatternDraw)) {
        setLockError(t.patternMismatch);
        setLockSetupStep("draw");
        setFirstPatternDraw(null);
        return;
      }
      setAppLockPattern(sequence);
      setAppLockEnabled(true);
      persistSettings({ ...currentSettingsBase(), appLockEnabled: true, appLockPattern: sequence });
      setLockSetupStep("askBiometric");
    }
  }
  async function enrollFingerprint() {
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const userId = new Uint8Array(16);
      crypto.getRandomValues(userId);
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: { name: "\u0645\u0635\u0627\u0631\u064A\u0641" },
          user: { id: userId, name: "user", displayName: "\u0645\u0635\u0627\u0631\u064A\u0641" },
          pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: "platform", userVerification: "required" },
          timeout: 6e4
        }
      });
      if (cred) {
        const idB64 = btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
        setBiometricCredentialId(idB64);
        persistSettings({ ...currentSettingsBase(), appLockEnabled: true, appLockPattern, biometricCredentialId: idB64 });
      }
    } catch (e) {
    }
    setLockSetupStep(null);
  }
  async function tryUnlockWithFingerprint() {
    if (!biometricCredentialId) return;
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const idBytes = Uint8Array.from(atob(biometricCredentialId), (c) => c.charCodeAt(0));
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [{ id: idBytes, type: "public-key" }],
          userVerification: "required",
          timeout: 6e4
        }
      });
      if (assertion) {
        setIsLocked(false);
        setLockError("");
      }
    } catch (e) {
    }
  }
  function attemptUnlock(sequence) {
    if (appLockPattern && JSON.stringify(sequence) === JSON.stringify(appLockPattern)) {
      setIsLocked(false);
      setLockError("");
    } else {
      setLockError(t.wrongPattern);
    }
  }
  async function persistExpenses(next) {
    setExpenses(next);
    setSaving(true);
    try {
      await window.storage.set("expenses", JSON.stringify(next), false);
    } catch (e) {
    } finally {
      setSaving(false);
    }
  }
  async function persistIncomes(next) {
    setIncomes(next);
    setSaving(true);
    try {
      await window.storage.set("incomes", JSON.stringify(next), false);
    } catch (e) {
    } finally {
      setSaving(false);
    }
  }
  async function persistCustomCategories(next) {
    setCustomCategories(next);
    try {
      await window.storage.set("customCategories", JSON.stringify(next), false);
    } catch (e) {
    }
  }
  function addCustomCategory() {
    const name = newCatName.trim();
    if (!name) return;
    const color = CUSTOM_COLOR_PALETTE[customCategories.length % CUSTOM_COLOR_PALETTE.length];
    const cat = { id: `custom_${Date.now().toString(36)}`, label: name, icon: newCatIcon, color };
    persistCustomCategories([...customCategories, cat]);
    setCategory(cat.id);
    setNewCatName("");
    setNewCatIcon(CUSTOM_ICON_CHOICES[0]);
    setShowNewCategoryForm(false);
  }
  function closeNewCategoryForm() {
    setShowNewCategoryForm(false);
    setNewCatName("");
    setNewCatIcon(CUSTOM_ICON_CHOICES[0]);
  }
  function calcCompute(a, b, op) {
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "*") return a * b;
    if (op === "/") return b === 0 ? 0 : a / b;
    return b;
  }
  function calcInputDigit(digit) {
    if (calcWaitingForNewValue) {
      setCalcDisplay(String(digit));
      setCalcWaitingForNewValue(false);
    } else {
      setCalcDisplay(calcDisplay === "0" ? String(digit) : calcDisplay + digit);
    }
  }
  function calcInputDecimal() {
    if (calcWaitingForNewValue) {
      setCalcDisplay("0.");
      setCalcWaitingForNewValue(false);
      return;
    }
    if (!calcDisplay.includes(".")) setCalcDisplay(calcDisplay + ".");
  }
  function calcClearAll() {
    setCalcDisplay("0");
    setCalcPrevValue(null);
    setCalcOperator(null);
    setCalcWaitingForNewValue(false);
  }
  function calcApplyOperator(nextOperator) {
    const inputValue = parseFloat(calcDisplay);
    if (calcPrevValue == null) {
      setCalcPrevValue(inputValue);
    } else if (calcOperator) {
      const result = calcCompute(calcPrevValue, inputValue, calcOperator);
      setCalcDisplay(String(result));
      setCalcPrevValue(result);
    }
    setCalcWaitingForNewValue(true);
    setCalcOperator(nextOperator);
  }
  function calcEquals() {
    const inputValue = parseFloat(calcDisplay);
    if (calcOperator && calcPrevValue != null) {
      const result = calcCompute(calcPrevValue, inputValue, calcOperator);
      setCalcDisplay(String(result));
      setCalcPrevValue(null);
      setCalcOperator(null);
      setCalcWaitingForNewValue(true);
    }
  }
  function calcUseAsAmount() {
    setAmount(calcDisplay);
    setShowCalculator(false);
    calcClearAll();
  }
  async function persistCategoryOverrides(next) {
    setCategoryOverrides(next);
    try {
      await window.storage.set("categoryOverrides", JSON.stringify(next), false);
    } catch (e) {
    }
  }
  function saveCategoryEdit(id, name, icon) {
    var _a;
    const trimmed = name.trim();
    if (!trimmed) return;
    persistCategoryOverrides({
      ...categoryOverrides,
      [id]: { ...categoryOverrides[id], name: trimmed, icon: icon || ((_a = categoryOverrides[id]) == null ? void 0 : _a.icon) }
    });
    setEditingCategoryId(null);
  }
  async function persistCategoryOrder(next) {
    setCategoryOrder(next);
    try {
      await window.storage.set("categoryOrder", JSON.stringify(next), false);
    } catch (e) {
    }
  }
  function deleteCategory(id) {
    persistCategoryOverrides({ ...categoryOverrides, [id]: { ...categoryOverrides[id], deleted: true } });
    setConfirmDeleteCategoryId(null);
  }
  function addEntry() {
    const val = parseAmount(amount);
    if (!val || val <= 0) {
      setAmountError(true);
      return;
    }
    setAmountError(false);
    if (addTab === "expense" && !category) {
      setCategoryError(true);
      return;
    }
    setCategoryError(false);
    if (editingId) {
      if (addTab === "expense") {
        persistExpenses(expenses.map((x) => x.id === editingId ? { ...x, amount: val, category, note: note.trim(), date } : x));
      } else {
        persistIncomes(incomes.map((x) => x.id === editingId ? { ...x, amount: val, note: note.trim(), date } : x));
      }
      setEditingId(null);
    } else {
      const entry = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        amount: val,
        category: addTab === "expense" ? category : void 0,
        note: note.trim(),
        date
      };
      if (addTab === "expense") {
        persistExpenses([entry, ...expenses]);
      } else {
        persistIncomes([entry, ...incomes]);
      }
    }
    setAmount("");
    setNote("");
    setCategory(null);
    setShowAddSheet(false);
  }
  function startEditExpense(x) {
    setEditingId(x.id);
    setAddTab("expense");
    setAmount(String(x.amount));
    setCategory(x.category);
    setCategoryError(false);
    setNote(x.note || "");
    setDate(x.date);
    setAmountError(false);
    setViewingExpenseId(null);
    setShowAddSheet(true);
  }
  function startEditIncome(x) {
    setEditingId(x.id);
    setAddTab("income");
    setAmount(String(x.amount));
    setNote(x.note || "");
    setDate(x.date);
    setAmountError(false);
    setViewingIncomeId(null);
    setShowAddSheet(true);
  }
  function closeAddSheet() {
    setShowAddSheet(false);
    setEditingId(null);
  }
  function removeExpense(id) {
    persistExpenses(expenses.filter((x) => x.id !== id));
  }
  function removeIncome(id) {
    persistIncomes(incomes.filter((x) => x.id !== id));
  }
  function resetAll() {
    saveExtra({ commits: [], debts: [] });
    persistExpenses([]);
    persistIncomes([]);
    setConfirmReset(false);
  }
  function exportBackup() {
    const stamp = new Date().toLocaleDateString("en-GB");
    setLastBackup(stamp);
    try { localStorage.setItem("masroufat-last-backup", stamp); } catch (e) {}
    const payload = {
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      expenses,
      incomes,
      customCategories,
      categoryOverrides,
      categoryOrder,
      extra
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `masroufat-backup-${todayStr()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  function triggerRestoreBackup() {
    if (restoreInputRef.current) restoreInputRef.current.click();
  }
  function handleRestoreFile(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        const restoredExpenses = Array.isArray(data.expenses) ? data.expenses : [];
        const restoredIncomes = Array.isArray(data.incomes) ? data.incomes : [];
        persistExpenses(restoredExpenses);
        persistIncomes(restoredIncomes);
        if (Array.isArray(data.customCategories)) {
          persistCustomCategories(data.customCategories.filter((c) => c && typeof c.id === "string"));
        }
        if (data.categoryOverrides && typeof data.categoryOverrides === "object" && !Array.isArray(data.categoryOverrides)) {
          persistCategoryOverrides(data.categoryOverrides);
        }
        if (Array.isArray(data.categoryOrder)) {
          persistCategoryOrder(data.categoryOrder.filter((id) => typeof id === "string"));
        }
        if (data.extra) saveExtra(cleanExtra(data.extra));
        setRestoreMessage(t.restoreSuccess);
      } catch (err) {
        setRestoreMessage(t.restoreError);
      }
      setTimeout(() => setRestoreMessage(""), 4e3);
    };
    reader.readAsText(file);
  }
  function navIcon(k) {
    const h = React.createElement;
    const dot = (x) => h("circle", { key: x, cx: x, cy: 12, r: 1.6 });
    const shape = k === "h" ? h("path", { d: "M3 11 12 3l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" })
      : k === "t" ? h("path", { d: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 10h18M10 10v10" })
      : k === "c" ? h("path", { d: "M5 21V11M12 21V4M19 21v-7" })
      : [5, 12, 19].map(dot);
    return h("svg", { width: 24, height: 24, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, shape);
  }
  function activeNav() {
    if (navPick) return navPick;
    if (showPlanner) return plannerMode === "schedules" ? "t" : "c";
    return showMore ? "m" : "h";
  }
  function pickNav(key, open) {
    setNavPick(key);
    setTimeout(() => {
      open();
      setNavPick(null);
    }, 180);
  }
  function cleanExtra(x) {
    return { commits: x && Array.isArray(x.commits) ? x.commits : [], debts: x && Array.isArray(x.debts) ? x.debts : [], seen: x && Array.isArray(x.seen) ? x.seen : [] };
  }
  function saveExtra(next) {
    setExtra(next);
    window.storage.set("extra", JSON.stringify(next), false).catch(() => {});
  }
  function openMore() {
    const cur = getCurrentPeriodMonth(monthStartDay, paydayOverrides);
    setViewMonth(cur.month);
    setViewYear(cur.year);
    setShowMore(true);
  }
  // Paying a commitment records a real expense; undoing it removes that same expense.
  function togglePay(c) {
    const now = reportData(0), start = now.range.slice(0, 10), id = c.id + "-" + start;
    const paid = c.paid.includes(start);
    persistExpenses(paid ? expenses.filter((x) => x.id !== id) : [...expenses, { id, amount: c.amount, category: "bills", note: c.name, date: todayStr() }]);
    saveExtra({ ...extra, commits: extra.commits.map((x) => x.id === c.id ? { ...x, paid: paid ? x.paid.filter((k) => k !== start) : [...x.paid, start] } : x) });
  }
  function dueAlerts() {
    const now = new Date();
    let k = now.getFullYear() * 12 + now.getMonth();
    const start = (n) => getPeriodRange(Math.floor(n / 12), n % 12, monthStartDay, paydayOverrides).startStr;
    if (todayStr() < start(k)) k -= 1;
    const seen = extra.seen || [];
    return window.MasroufatDue(extra.commits, start(k), todayStr()).filter((a) => !seen.includes(a));
  }
  function redDot() {
    return React.createElement("span", { role: "status", "aria-label": isRtl ? "ميعاد دفع قرّب" : "Payment due", style: { position: "absolute", top: -2, insetInlineEnd: -5, width: 7, height: 7, borderRadius: "50%", background: "#FF453A", boxShadow: "0 0 0 2px #1C1F30, 0 0 6px rgba(255,69,58,0.8)" } });
  }
  function lastExpense() {
    const range = reportData(0).range.slice(0, 10);
    const x = [...expenses].reverse().find((e) => e.date >= range && e.date <= todayStr());
    if (!x) return null;
    const cat = dynCatById[x.category];
    return { amount: x.amount, name: cat ? catLabel(cat) : isRtl ? "أخرى" : "Other" };
  }
  // Last completed week, Saturday to Friday.
  function weekRecap() {
    const today = new Date(todayStr() + "T12:00:00Z");
    const back = (n) => new Date(today.getTime() - n * 864e5).toISOString().slice(0, 10);
    const toSat = (today.getUTCDay() + 1) % 7;
    const start = back(toSat + 7), end = back(toSat + 1), prevStart = back(toSat + 14);
    const name = (x) => { const c = dynCatById[x.category]; return c ? catLabel(c) : isRtl ? "أخرى" : "Other"; };
    const rows = expenses.filter((x) => x.date >= start && x.date <= end).map((x) => ({ amount: x.amount, date: x.date, name: name(x) }));
    const prevTotal = expenses.filter((x) => x.date >= prevStart && x.date < start).reduce((t2, x) => t2 + x.amount, 0);
    return { start, end, rows, prevTotal, total: rows.reduce((t2, x) => t2 + x.amount, 0) };
  }
  // Messages from the advisor worth a red dot, minus the ones already read.
  function advisorNews() {
    const now = reportData(0), start = now.range.slice(0, 10), week = weekRecap(), out = [];
    if (week.rows.length) out.push("week|" + week.start);
    const elapsed = Math.round((new Date(todayStr()) - new Date(start)) / 864e5) + 1;
    if (now.income && (balance <= 0 || (elapsed >= 5 && daysRemaining && (now.expense / elapsed) > 1.15 * (balance / daysRemaining)))) out.push("tight|" + start);
    const last = expenses[expenses.length - 1];
    if (last && now.income && last.date >= start && last.amount >= now.income * 0.15 && !/^c\d+-/.test(last.id)) out.push("big|" + last.id);
    const seen = extra.seen || [];
    return out.filter((k) => !seen.includes(k));
  }
  function renderMore() {
    if (!showMore) return null;
    const now = reportData(0), prev = reportData(-1);
    return React.createElement(window.MasroufatMore, { alerts: dueAlerts(), news: advisorNews(), week: weekRecap(), dot: redDot(), markSeen: (a) => saveExtra({ ...extra, seen: [...(extra.seen || []), ...a].slice(-60) }), ar: isRtl, theme, currency, data: extra, save: saveExtra, togglePay, payments: expenses.filter((x) => /^c\d+-/.test(x.id)), balance, days: daysRemaining, today: todayStr(), period: { start: now.range.slice(0, 10) }, prevStart: prev.range.slice(0, 10), now, prev, history: [-1, -2, -3, -4, -5, -6].map((i) => reportData(i)), count: expenses.length, last: lastExpense(), onClose: () => setShowMore(false) });
  }
  function goHome() {
    const cur = getCurrentPeriodMonth(monthStartDay, paydayOverrides);
    setViewMonth(cur.month);
    setViewYear(cur.year);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setShowToday(true);
  }
  function renderTodaySheet() {
    if (!showToday) return null;
    const h = React.createElement;
    const spent = expenses.filter((x) => x.date === todayStr()).reduce((a, x) => a + x.amount, 0);
    const days = Math.max(1, daysRemaining || 1);
    // The balance already has today's spending taken off, so add it back before sharing it over the days left.
    const allowance = Math.max(0, Math.floor((balance + spent) / days));
    const left = allowance - spent;
    const box = (label, value, color) => h("div", { style: { flex: 1, minWidth: 0, background: "#F3F5F9", borderRadius: 14, padding: 10, textAlign: "center" } },
      h("div", { style: { fontSize: 12, color: "#777" } }, label),
      h("div", { className: "amount-num", style: { fontSize: 20, fontWeight: 800, color } }, fmt(value)));
    return h("div", { onClick: () => setShowToday(false), style: { position: "fixed", inset: 0, zIndex: 40, background: "rgba(20,26,38,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 } },
      h("div", { onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 340, background: "#fff", borderRadius: 22, padding: 16, boxShadow: "0 18px 44px rgba(0,0,0,0.3)" } },
        h("div", { style: { display: "flex", direction: "ltr", flexDirection: isRtl ? "row-reverse" : "row", alignItems: "center", gap: 10, marginBottom: 12 } },
          h("button", { className: "x-btn", onClick: () => setShowToday(false), "aria-label": isRtl ? "إغلاق" : "Close", style: { width: 34, height: 34, borderRadius: 12, border: "none", background: "#F3F5F9", color: "#1F2233", fontSize: 16, fontWeight: 700, padding: 0 } }, "\u2715"),
          h("div", { style: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: 800, color: "#1F2233" } }, isRtl ? "ملخص اليوم" : "Today"),
          h("div", { style: { width: 34 } })),
        h("div", { style: { background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, color: "#fff", borderRadius: 16, padding: 14, textAlign: "center" } },
          h("div", { style: { fontSize: 13 } }, isRtl ? "تقدر تصرف النهارده" : "You can spend today"),
          h("div", { className: "amount-num", style: { fontSize: 36, fontWeight: 800, color: theme.gaugeDark } }, currency, " ", fmt(allowance)),
          daysRemaining != null && h("div", { style: { fontSize: 12, opacity: 0.8 } }, formatDaysLeft(daysRemaining, language))),
        h("div", { style: { display: "flex", gap: 8, marginTop: 8 } },
          box(isRtl ? "صرفت النهارده" : "Spent today", spent, "#C9372C"),
          box(left < 0 ? isRtl ? "زيادة عن حد اليوم" : "Over today's limit" : isRtl ? "فاضل من النهارده" : "Left for today", Math.abs(left), left < 0 ? "#C9372C" : "#1E8E5A"))));
  }
  function reportData(offset) {
    const base = new Date();
    const today = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, "0")}-${String(base.getDate()).padStart(2, "0")}`;
    let k = base.getFullYear() * 12 + base.getMonth();
    const at = (n) => getPeriodRange(Math.floor(n / 12), n % 12, monthStartDay, paydayOverrides);
    if (today < at(k).startStr) k -= 1;
    const range = at(k + offset);
    const last = addDaysToStr(range.endStr, -1);
    const inRange = (x) => x.date >= range.startStr && x.date < range.endStr;
    const name = (x) => { const c = dynCatById[x.category]; return c ? catLabel(c) : isRtl ? "أخرى" : "Other"; };
    const exp = expenses.filter(inRange), inc = incomes.filter(inRange);
    const sums = {};
    exp.forEach((x) => { sums[name(x)] = (sums[name(x)] || 0) + x.amount; });
    const sum = (list) => list.reduce((t2, x) => t2 + x.amount, 0);
    return {
      ar: isRtl, currency, file: last.slice(0, 7), range: range.startStr + " → " + last,
      title: new Date(last + "T12:00:00").toLocaleDateString(isRtl ? "ar-EG-u-nu-latn" : "en-US", { month: "long", year: "numeric" }),
      income: sum(inc), expense: sum(exp),
      categories: Object.entries(sums).map(([n, total]) => ({ name: n, total })).sort((p, q) => q.total - p.total),
      rows: [...inc.map((x) => ({ ...x, inc: true, name: isRtl ? "دخل" : "Income" })), ...exp.map((x) => ({ ...x, name: name(x) }))].sort((p, q) => p.date.localeCompare(q.date))
    };
  }
  function renderReportPage() {
    const h = React.createElement, d = reportData(reportOffset);
    const arrow = (label, step, off) => h("button", { dir: "ltr", disabled: off, onClick: () => setReportOffset(reportOffset + step), style: { width: 40, height: 40, borderRadius: 12, border: "none", background: "#F3F5F9", fontSize: 20, opacity: off ? 0.3 : 1 } }, label);
    const line = (label, value, color) => h("div", { style: { display: "flex", justifyContent: "space-between", padding: "10px 0", fontWeight: 700 } }, h("span", null, label), h("span", { className: "amount-num", style: { color } }, currency, " ", fmt(value)));
    return h("div", null,
      h("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", margin: "16px 0 4px" } }, arrow(isRtl ? "\u203A" : "\u2039", -1, false), h("b", null, d.title), arrow(isRtl ? "\u2039" : "\u203A", 1, reportOffset >= 0)),
      h("div", { style: { textAlign: "center", fontSize: 12, color: "#8A90A0", marginBottom: 10 } }, d.range),
      line(isRtl ? "الدخل" : "Income", d.income, "#1E8E5A"),
      line(isRtl ? "المصروف" : "Expenses", d.expense, "#C9372C"),
      h("button", { onClick: () => window.MasroufatReport(d), style: { width: "100%", marginTop: 12, padding: 14, border: "none", borderRadius: 14, background: theme.accent, color: "#fff", fontFamily: "inherit", fontWeight: 800, fontSize: 15 } }, isRtl ? "حفظ التقرير PDF" : "Save PDF report"),
      h("label", { style: { display: "flex", gap: 10, alignItems: "center", marginTop: 20, fontSize: 13, fontWeight: 700 } },
        h("input", { type: "checkbox", checked: reportAuto, onChange: (ev) => { const v = ev.target.checked; setReportAuto(v); try { localStorage.setItem("masroufat-report-auto", v ? "1" : "0"); } catch (e) {} } }),
        isRtl ? "ذكّرني بتقرير الشهر اللي خلص" : "Remind me of last month's report"));
  }
  function renderReportReminder() {
    if (!reportAuto) return null;
    const d = reportData(-1);
    if (reportSeen === d.file || !d.rows.length) return null;
    const done = () => { setReportSeen(d.file); try { localStorage.setItem("masroufat-report-seen", d.file); } catch (e) {} };
    const h = React.createElement;
    return h("div", { style: { position: "fixed", bottom: 110, left: 16, right: 16, zIndex: 14, display: "flex", alignItems: "center", gap: 10, padding: 12, borderRadius: 16, background: "#1C1F30", color: "#fff", fontSize: 13, fontWeight: 700, boxShadow: "0 8px 20px rgba(0,0,0,0.3)" } },
      h("span", { style: { flex: 1 } }, (isRtl ? "تقرير " : "Report ready: ") + d.title + (isRtl ? " جاهز" : "")),
      h("button", { onClick: () => { window.MasroufatReport(d); done(); }, style: { border: "none", borderRadius: 10, padding: "8px 12px", background: theme.accent, color: "#fff", fontWeight: 800 } }, "PDF"),
      h("button", { className: "x-btn", onClick: done, "aria-label": isRtl ? "إغلاق" : "Close", style: { border: "none", background: "none", color: "#fff", fontSize: 16 } }, "\u2715"));
  }
  function getPeriodRange(year, month, defaultDay, overrides) {
    const pad = (n) => String(n).padStart(2, "0");
    const startStr = `${year}-${pad(month + 1)}-${pad(resolvePayday(year, month, defaultDay, overrides))}`;
    let endMonth = month + 1;
    let endYear = year;
    if (endMonth > 11) {
      endMonth = 0;
      endYear += 1;
    }
    const endStr = `${endYear}-${pad(endMonth + 1)}-${pad(resolvePayday(endYear, endMonth, defaultDay, overrides))}`;
    return { startStr, endStr };
  }
  const periodRange = useMemo(
    () => getPeriodRange(viewYear, viewMonth, monthStartDay, paydayOverrides),
    [viewMonth, viewYear, monthStartDay, paydayOverrides]
  );
  const displayPeriodLabel = useMemo(() => {
    const start = parseDateStr(periodRange.startStr);
    const endInclusive = parseDateStr(addDaysToStr(periodRange.endStr, -1));
    const counts = {};
    let cursor = new Date(start.year, start.month, start.day);
    const endDate = new Date(endInclusive.year, endInclusive.month, endInclusive.day);
    let guard = 0;
    while (cursor <= endDate && guard < 62) {
      const key = `${cursor.getFullYear()}-${cursor.getMonth()}`;
      counts[key] = (counts[key] || 0) + 1;
      cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1);
      guard++;
    }
    let bestKey = `${viewYear}-${viewMonth}`;
    let bestCount = -1;
    for (const [key, count] of Object.entries(counts)) {
      if (count > bestCount) {
        bestCount = count;
        bestKey = key;
      }
    }
    const [y, m] = bestKey.split("-").map(Number);
    return { year: y, month: m };
  }, [periodRange, viewYear, viewMonth]);
  const viewedPeriodPayday = useMemo(
    () => resolvePayday(viewYear, viewMonth, monthStartDay, paydayOverrides),
    [viewYear, viewMonth, monthStartDay, paydayOverrides]
  );
  const viewedPeriodHasOverride = paydayOverrides[`${viewYear}-${viewMonth}`] != null;
  const allCategories = useMemo(
    () => [...CATEGORIES, ...customCategories].map((c) => {
      var _a;
      return ((_a = categoryOverrides[c.id]) == null ? void 0 : _a.icon) ? { ...c, icon: categoryOverrides[c.id].icon } : c;
    }),
    [customCategories, categoryOverrides]
  );
  const dynCatById = useMemo(() => Object.fromEntries(allCategories.map((c) => [c.id, c])), [allCategories]);
  function catLabel(c) {
    const override = categoryOverrides[c.id];
    if (override && override.name) return override.name;
    return c.label || c[language] || "";
  }
  const visibleCategories = useMemo(() => {
    const live = allCategories.filter((c) => {
      var _a;
      return !((_a = categoryOverrides[c.id]) == null ? void 0 : _a.deleted);
    });
    const byId = new Map(live.map((c) => [c.id, c]));
    const ordered = categoryOrder.map((id) => byId.get(id)).filter(Boolean);
    const seen = new Set(ordered.map((c) => c.id));
    return [...ordered, ...live.filter((c) => !seen.has(c.id))];
  }, [allCategories, categoryOverrides, categoryOrder]);
  const monthExpenses = useMemo(() => {
    return expenses.filter((x) => x.date >= periodRange.startStr && x.date < periodRange.endStr);
  }, [expenses, periodRange]);
  const monthIncomes = useMemo(() => {
    return incomes.filter((x) => x.date >= periodRange.startStr && x.date < periodRange.endStr);
  }, [incomes, periodRange]);
  const monthExpenseTotal = useMemo(
    () => monthExpenses.reduce((s, x) => s + x.amount, 0),
    [monthExpenses]
  );
  const monthIncomeTotal = useMemo(
    () => monthIncomes.reduce((s, x) => s + x.amount, 0),
    [monthIncomes]
  );
  const carriedBalance = useMemo(() => {
    const priorIncomes = incomes.filter((x) => x.date < periodRange.startStr).reduce((s, x) => s + x.amount, 0);
    const priorExpenses = expenses.filter((x) => x.date < periodRange.startStr).reduce((s, x) => s + x.amount, 0);
    return priorIncomes - priorExpenses;
  }, [incomes, expenses, periodRange]);
  const balance = carriedBalance + monthIncomeTotal - monthExpenseTotal;
  const balanceGaugeBase = carriedBalance + monthIncomeTotal;
  const balancePct = balanceGaugeBase > 0 ? Math.min(1, Math.max(0, balance / balanceGaugeBase)) : balance > 0 ? 1 : 0;
  const GAUGE_R = 64;
  const GAUGE_CIRC = 2 * Math.PI * GAUGE_R;
  const gaugeDashOffset = GAUGE_CIRC * (1 - balancePct);
  const isViewingCurrentPeriod = todayStr() >= periodRange.startStr && todayStr() < periodRange.endStr;
  const daysRemaining = useMemo(() => {
    if (!isViewingCurrentPeriod) return null;
    const today = parseDateStr(todayStr());
    const lastDay = parseDateStr(addDaysToStr(periodRange.endStr, -1));
    const msPerDay = 24 * 60 * 60 * 1e3;
    const diff = Math.round((new Date(lastDay.year, lastDay.month, lastDay.day) - new Date(today.year, today.month, today.day)) / msPerDay);
    return diff + 1;
  }, [isViewingCurrentPeriod, periodRange]);
  function formatDaysLeft(n, language2) {
    if (n <= 1) return TXT[language2].daysLeftLast;
    if (n === 2) return TXT[language2].daysLeftTwo;
    const key = language2 === "ar" && n >= 3 && n <= 10 ? "daysLeftFew" : "daysLeftMany";
    return TXT[language2][key].replace("{n}", n);
  }
  const isLowBalance = !loading && notificationsEnabled && balance < 1e3;
  const anyWindowOpen = !!(showMenu || showCategoryManager || showNewCategoryForm || showAddSheet || showPlanner || showIncomeSheet || showCalculator || showPaydayMonthsList || viewingExpenseId != null || viewingIncomeId != null || editingCategoryId != null);
  const editingCategory = editingCategoryId != null ? dynCatById[editingCategoryId] : null;
  useEffect(() => {
    if (!anyWindowOpen) return void 0;
    const html = document.documentElement;
    const body = document.body;
    const prev = { h: html.style.overflow, b: body.style.overflow, o: html.style.overscrollBehaviorY };
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehaviorY = "contain";
    return () => {
      html.style.overflow = prev.h;
      body.style.overflow = prev.b;
      html.style.overscrollBehaviorY = prev.o;
    };
  }, [anyWindowOpen]);
  const [plannerMonth, setPlannerMonth] = useState(viewMonth);
  const [plannerYear, setPlannerYear] = useState(viewYear);
  const [plannerTab, setPlannerTab] = useState("current");
  const [plannerMode, setPlannerMode] = useState("planner");
  const [plannerYearOnly, setPlannerYearOnly] = useState(now.getFullYear());
  const [customStart, setCustomStart] = useState(todayStr());
  const [customEnd, setCustomEnd] = useState(todayStr());
  const [plannerCategoryFilter, setPlannerCategoryFilter] = useState(null);
  function openPlanner() {
    setPlannerMonth(viewMonth);
    setPlannerYear(viewYear);
    setPlannerTab("current");
    setPlannerMode("planner");
    setPlannerCategoryFilter(null);
    setShowPlanner(true);
  }
  function openSchedules() {
    setPlannerYearOnly(now.getFullYear());
    setPlannerTab("years");
    setPlannerMode("schedules");
    setPlannerCategoryFilter(null);
    setShowPlanner(true);
  }
  function shiftPlannerMonth(delta) {
    let m = plannerMonth + delta;
    let y = plannerYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
    if (m > 11) {
      m = 0;
      y += 1;
    }
    setPlannerMonth(m);
    setPlannerYear(y);
  }
  const plannerPeriodRange = useMemo(
    () => getPeriodRange(plannerYear, plannerMonth, monthStartDay, paydayOverrides),
    [plannerYear, plannerMonth, monthStartDay, paydayOverrides]
  );
  const plannerExpenses = useMemo(() => {
    if (plannerTab === "current") {
      return expenses.filter((x) => x.date >= plannerPeriodRange.startStr && x.date < plannerPeriodRange.endStr);
    }
    if (plannerTab === "years") {
      return expenses.filter((x) => parseDateStr(x.date).year === plannerYearOnly);
    }
    if (plannerTab === "custom") {
      return expenses.filter((x) => x.date >= customStart && x.date <= customEnd);
    }
    return expenses.filter((x) => x.date >= plannerPeriodRange.startStr && x.date < plannerPeriodRange.endStr);
  }, [expenses, plannerTab, plannerPeriodRange, plannerYearOnly, customStart, customEnd]);
  const plannerExpenseTotal = useMemo(
    () => plannerExpenses.reduce((s, x) => s + x.amount, 0),
    [plannerExpenses]
  );
  const plannerRemaining = useMemo(() => {
    let startStr, endStr;
    if (plannerTab === "years") {
      startStr = `${plannerYearOnly}-01-01`;
      endStr = `${plannerYearOnly + 1}-01-01`;
    } else if (plannerTab === "custom") {
      startStr = customStart;
      endStr = addDaysToStr(customEnd, 1);
    } else {
      startStr = plannerPeriodRange.startStr;
      endStr = plannerPeriodRange.endStr;
    }
    const carried = incomes.filter((x) => x.date < startStr).reduce((sum, x) => sum + x.amount, 0) - expenses.filter((x) => x.date < startStr).reduce((sum, x) => sum + x.amount, 0);
    const rangeIncome = incomes.filter((x) => x.date >= startStr && x.date < endStr).reduce((sum, x) => sum + x.amount, 0);
    return carried + rangeIncome - plannerExpenseTotal;
  }, [incomes, expenses, plannerTab, plannerPeriodRange, plannerYearOnly, customStart, customEnd, plannerExpenseTotal]);
  const plannerCategoryBreakdown = useMemo(() => {
    const map = {};
    for (const x of plannerExpenses) {
      map[x.category] = (map[x.category] || 0) + x.amount;
    }
    return allCategories.map((c) => ({ ...c, total: map[c.id] || 0 })).filter((c) => c.total > 0).sort((a, b) => b.total - a.total);
  }, [plannerExpenses, allCategories]);
  const plannerCategoryFilteredGroups = useMemo(() => {
    if (!plannerCategoryFilter) return [];
    const groups = {};
    for (const x of plannerExpenses) {
      if (x.category !== plannerCategoryFilter) continue;
      groups[x.date] = groups[x.date] || [];
      groups[x.date].push(x);
    }
    return Object.entries(groups).sort((a, b) => a[0] < b[0] ? 1 : -1);
  }, [plannerExpenses, plannerCategoryFilter]);
  useEffect(() => {
    if (plannerCategoryFilter && plannerCategoryFilteredGroups.length === 0) setPlannerCategoryFilter(null);
  }, [plannerCategoryFilter, plannerCategoryFilteredGroups]);
  const plannerFilteredCategory = useMemo(() => {
    if (!plannerCategoryFilter) return null;
    return allCategories.find((c) => c.id === plannerCategoryFilter) || catById.other;
  }, [plannerCategoryFilter, allCategories]);
  const plannerFilteredCategoryTotal = useMemo(() => {
    if (!plannerCategoryFilter) return 0;
    const found = plannerCategoryBreakdown.find((c) => c.id === plannerCategoryFilter);
    return found ? found.total : 0;
  }, [plannerCategoryFilter, plannerCategoryBreakdown]);
  const financialFacts = useMemo(() => {
    const allTimeExpenseTotal = expenses.reduce((s, x) => s + x.amount, 0);
    const allTimeIncomeTotal = incomes.reduce((s, x) => s + x.amount, 0);
    const monthsSet = new Set(expenses.map((x) => x.date.slice(0, 7)));
    const monthsCount = Math.max(1, monthsSet.size);
    const avgMonthly = allTimeExpenseTotal / monthsCount;
    const map = {};
    for (const x of expenses) map[x.category] = (map[x.category] || 0) + x.amount;
    const topEntries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const topCategory = topEntries.length > 0 ? dynCatById[topEntries[0][0]] || catById.other : null;
    const topCategoryTotal = topEntries.length > 0 ? topEntries[0][1] : 0;
    return {
      allTimeExpenseTotal,
      allTimeIncomeTotal,
      avgMonthly,
      transactionsCount: expenses.length + incomes.length,
      topCategory,
      topCategoryTotal
    };
  }, [expenses, incomes, dynCatById]);
  const groupedByDay = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const groups = {};
    for (const x of monthExpenses) {
      const c = dynCatById[x.category] || catById.other;
      const label = catLabel(c).toLowerCase();
      const noteText = (x.note || "").toLowerCase();
      if (q && !label.includes(q) && !noteText.includes(q)) continue;
      groups[x.date] = groups[x.date] || [];
      groups[x.date].push({ ...x, kind: "expense" });
    }
    return Object.entries(groups).sort((a, b) => a[0] < b[0] ? 1 : -1);
  }, [monthExpenses, searchQuery, language]);
  const [incomeMonth, setIncomeMonth] = useState(viewMonth);
  const [incomeYear, setIncomeYear] = useState(viewYear);
  function openIncomeSheet() {
    setIncomeMonth(viewMonth);
    setIncomeYear(viewYear);
    setShowIncomeSheet(true);
  }
  function shiftIncomeMonth(delta) {
    let m = incomeMonth + delta;
    let y = incomeYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
    if (m > 11) {
      m = 0;
      y += 1;
    }
    setIncomeMonth(m);
    setIncomeYear(y);
  }
  const incomeSheetPeriodRange = useMemo(
    () => getPeriodRange(incomeYear, incomeMonth, monthStartDay, paydayOverrides),
    [incomeYear, incomeMonth, monthStartDay, paydayOverrides]
  );
  const incomeSheetIncomes = useMemo(
    () => incomes.filter((x) => x.date >= incomeSheetPeriodRange.startStr && x.date < incomeSheetPeriodRange.endStr),
    [incomes, incomeSheetPeriodRange]
  );
  const incomeSheetTotal = useMemo(
    () => incomeSheetIncomes.reduce((s, x) => s + x.amount, 0),
    [incomeSheetIncomes]
  );
  const sortedIncomeSheetIncomes = useMemo(
    () => [...incomeSheetIncomes].sort((a, b) => a.date < b.date ? 1 : -1),
    [incomeSheetIncomes]
  );
  function shiftMonth(delta) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    }
    if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewMonth(m);
    setViewYear(y);
    setShowPaydayEditor(false);
  }
  return /* @__PURE__ */ React.createElement(
    "div",
    {
      dir: isRtl ? "rtl" : "ltr",
      style: {
        fontFamily: "'Cairo', sans-serif",
        background: "#F3F5F9",
        minHeight: "100vh",
        color: "#1E2530",
        paddingBottom: 96
      }
    },
    /* @__PURE__ */ React.createElement("style", null, `
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap');
        button, input, select, textarea, .planner-sheet { font-family: 'Cairo', sans-serif; }
        .amount-num { font-variant-numeric: tabular-nums; direction: ltr; unicode-bidi: plaintext; }
        button:focus-visible, input:focus-visible { outline: 2px solid ${theme.accent}; outline-offset: 2px; }
        /* Raised, pressable look for the main action buttons: a darker "lip" under the button
           (a box-shadow, so it never changes the button's size), a soft highlight on top, and
           it sinks a little when pressed. --edge is the darker shade of the button's colour. */
        .btn-raised {
          background-image: linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.06) 100%);
          box-shadow: 0 4px 0 var(--edge), 0 7px 10px rgba(20,26,38,0.18), inset 0 1px 0 rgba(255,255,255,0.35);
          transition: transform 0.08s ease, box-shadow 0.08s ease, filter 0.15s ease;
          -webkit-tap-highlight-color: transparent;
          user-select: none;
        }
        @media (hover: hover) { .btn-raised:hover:not(:disabled) { filter: brightness(1.05); } }
        .btn-raised:active:not(:disabled) {
          transform: translateY(3px);
          box-shadow: 0 1px 0 var(--edge), 0 2px 4px rgba(20,26,38,0.18), inset 0 1px 0 rgba(255,255,255,0.25);
        }
        .btn-raised:disabled { box-shadow: 0 1px 0 var(--edge); }
        /* Bottom bar buttons: every icon sits on the same raised "key" (same size for all four),
           with a darker lip underneath, and the key sinks when the button is pressed. */
        .nav-key { -webkit-tap-highlight-color: transparent; user-select: none; position: relative; top: 5px; }
        .nav-cap {
          width: 40px; height: 32px; flex-shrink: 0; border-radius: 11px; margin-bottom: 5px;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(180deg, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.12) 100%);
          box-shadow: 0 3px 0 rgba(0,0,0,0.26), 0 5px 8px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.45);
          transition: transform 0.08s ease, box-shadow 0.08s ease;
        }
        /* The floating "+" (add) button: raised green key with a darker lip, sinks when pressed */
        .fab-add {
          background: linear-gradient(180deg, #4CC17F 0%, #2E9E5B 100%);
          box-shadow: 0 5px 0 #1F7440, 0 10px 16px rgba(20,26,38,0.28), inset 0 2px 0 rgba(255,255,255,0.45);
          transition: transform 0.08s ease, box-shadow 0.08s ease;
          -webkit-tap-highlight-color: transparent;
        }
        .fab-add:active {
          transform: translateY(4px);
          box-shadow: 0 1px 0 #1F7440, 0 3px 6px rgba(20,26,38,0.28), inset 0 2px 0 rgba(255,255,255,0.35);
        }
        .nav-key .nav-cap { background: none !important; border: none !important; box-shadow: none !important; }
        .nav-key:active .nav-cap {
          transform: translateY(2px);
          box-shadow: 0 1px 0 rgba(0,0,0,0.26), 0 2px 3px rgba(0,0,0,0.16), inset 0 1px 0 rgba(255,255,255,0.35);
        }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
      `),
    isLocked && /* @__PURE__ */ React.createElement("div", { style: {
      position: "fixed",
      inset: 0,
      zIndex: 100,
      background: `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 24
    } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 40, marginBottom: 10 } }, "\u{1F512}"), /* @__PURE__ */ React.createElement("div", { style: { color: "#fff", fontSize: 15, fontWeight: 600, marginBottom: 18, textAlign: "center" } }, t.unlockTitle), /* @__PURE__ */ React.createElement("div", { style: { background: "#fff", borderRadius: 20, padding: 20 } }, /* @__PURE__ */ React.createElement(
      PatternPad,
      {
        onComplete: attemptUnlock,
        accentColor: theme.accent,
        errorColor: "#E64A3B",
        errorPulse: !!lockError
      }
    )), /* @__PURE__ */ React.createElement("div", { style: { height: 20, marginTop: 10 } }, lockError && /* @__PURE__ */ React.createElement("div", { style: { color: "#fff", background: "rgba(230,74,59,0.9)", padding: "4px 12px", borderRadius: 8, fontSize: 12, fontWeight: 700 } }, lockError)), biometricCredentialId && /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: tryUnlockWithFingerprint,
        style: {
          marginTop: 8,
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: "rgba(255,255,255,0.16)",
          border: "none",
          borderRadius: 14,
          padding: "10px 18px",
          color: "#fff",
          fontWeight: 700,
          fontSize: 14,
          cursor: "pointer"
        }
      },
      /* @__PURE__ */ React.createElement("span", { style: { fontSize: 18 } }, "\u{1F513}"),
      t.useFingerprint
    )),
    lockSetupStep && /* @__PURE__ */ React.createElement("div", { style: { position: "fixed", inset: 0, zIndex: 100, background: "rgba(20,26,38,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 } }, /* @__PURE__ */ React.createElement("div", { style: { background: "#fff", borderRadius: 20, padding: 24, width: "100%", maxWidth: 340, display: "flex", flexDirection: "column", alignItems: "center" } }, lockSetupStep === "askBiometric" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 40, marginBottom: 10 } }, "\u{1F446}"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 15, fontWeight: 700, marginBottom: 18, textAlign: "center" } }, t.addFingerprintQ), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 10, width: "100%" } }, /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => setLockSetupStep(null),
        style: { flex: 1, padding: "12px", borderRadius: 12, border: "1px solid #E4E7ED", background: "#fff", color: "#4a4f5a", fontWeight: 700, fontSize: 14, cursor: "pointer" }
      },
      t.skip
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: enrollFingerprint,
        style: { flex: 1, padding: "12px", borderRadius: 12, border: "none", background: theme.accent, color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }
      },
      t.useFingerprint
    ))) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 15, fontWeight: 700, marginBottom: 16, textAlign: "center" } }, lockSetupStep === "draw" ? t.setPatternTitle : t.confirmPatternTitle), /* @__PURE__ */ React.createElement(
      PatternPad,
      {
        onComplete: handlePatternDrawn,
        accentColor: theme.accent,
        errorColor: "#E64A3B",
        errorPulse: !!lockError
      }
    ), /* @__PURE__ */ React.createElement("div", { style: { height: 20, marginTop: 8 } }, lockError && /* @__PURE__ */ React.createElement("div", { style: { color: "#E64A3B", fontSize: 12, fontWeight: 700 } }, lockError)), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => {
          setLockSetupStep(null);
          setLockError("");
          setFirstPatternDraw(null);
        },
        style: { marginTop: 4, background: "none", border: "none", color: "#9AA3B2", fontSize: 13, cursor: "pointer", textDecoration: "underline" }
      },
      t.cancel
    )))),
    /* @__PURE__ */ React.createElement("div", { style: { maxWidth: 460, margin: "0 auto", padding: "16px 16px 0", position: "relative" } }, /* @__PURE__ */ React.createElement(
      "div",
      { ref: headerRef,
        style: {
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 15,
          background: "#F3F5F9",
          marginTop: -16,
          paddingTop: 16,
          paddingBottom: 8,
          marginBottom: 8
        }
      },
      /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8, direction: "ltr", flexDirection: isRtl ? "row" : "row-reverse" } }, /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => shiftMonth(1),
          "aria-label": isRtl ? "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u062C\u0627\u064A" : "Next month",
          style: { background: "#fff", border: "none", borderRadius: 10, width: 34, height: 34, fontSize: 16, cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }
        },
        isRtl ? "\u2039" : "\u203A"
      ), /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", position: "relative", direction: isRtl ? "rtl" : "ltr" } }, /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 700, fontSize: 15 } }, MONTH_NAMES[language][displayPeriodLabel.month], " ", displayPeriodLabel.year), monthStartDay !== 1 && /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => setShowPaydayEditor((v) => !v),
          "aria-label": t.paydayForPeriod,
          style: { background: "transparent", border: "none", cursor: "pointer", padding: 0, marginTop: 1, display: "flex", alignItems: "center", gap: 3, margin: "1px auto 0" }
        },
        /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontSize: 11, color: viewedPeriodHasOverride ? theme.accent : "#9AA3B2", fontWeight: viewedPeriodHasOverride ? 700 : 400 } }, formatPeriodLabel(periodRange, language)),
        /* @__PURE__ */ React.createElement("span", { style: { fontSize: 10, color: "#B0B6C2" } }, "\u270E")
      ), showPaydayEditor && /* @__PURE__ */ React.createElement(
        "div",
        {
          style: {
            position: "absolute",
            top: "100%",
            left: "50%",
            transform: "translateX(-50%)",
            marginTop: 6,
            background: "#fff",
            borderRadius: 12,
            padding: "10px 12px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
            zIndex: 20,
            width: 190
          }
        },
        /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "#9AA3B2", fontWeight: 600, marginBottom: 6, whiteSpace: "nowrap" } }, t.paydayForPeriod),
        /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 10 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setPaydayForPeriod(viewYear, viewMonth, viewedPeriodPayday - 1),
            style: { width: 26, height: 26, borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", cursor: "pointer", fontSize: 15, lineHeight: 1 }
          },
          "\u2212"
        ), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700, fontSize: 14, minWidth: 20, textAlign: "center" } }, viewedPeriodPayday), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setPaydayForPeriod(viewYear, viewMonth, viewedPeriodPayday + 1),
            style: { width: 26, height: 26, borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", cursor: "pointer", fontSize: 15, lineHeight: 1 }
          },
          "+"
        )),
        viewedPeriodHasOverride && /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => resetPaydayForPeriod(viewYear, viewMonth),
            style: { marginTop: 8, width: "100%", background: "transparent", border: "none", color: theme.accent, fontSize: 11, fontWeight: 700, cursor: "pointer" }
          },
          "\u21BA ",
          t.resetPayday
        )
      )), /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => shiftMonth(-1),
          "aria-label": isRtl ? "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u0644\u064A \u0641\u0627\u062A" : "Previous month",
          style: { background: "#fff", border: "none", borderRadius: 10, width: 34, height: 34, fontSize: 16, cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }
        },
        isRtl ? "\u203A" : "\u2039"
      )),
      /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, /* @__PURE__ */ React.createElement("div", { style: { width: 40, height: 40, borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 3px rgba(0,0,0,0.08)" } }, React.createElement("svg", { width: 28, height: 28, viewBox: "0 0 24 24", "aria-label": "crown" },
      React.createElement("defs", null, React.createElement("linearGradient", { id: "crownGold", x1: 0, y1: 0, x2: 0, y2: 1 }, React.createElement("stop", { offset: "0", stopColor: "#FFE29A" }), React.createElement("stop", { offset: "1", stopColor: "#C9911F" }))),
      React.createElement("g", { fill: "url(#crownGold)" },
        React.createElement("path", { d: "M5 16.5 4 8.5 9 12l3-6 3 6 5-3.5-1 8z", stroke: "#C9911F", strokeWidth: 0.6, strokeLinejoin: "round" }),
        [[4, 7.2, 1.7], [12, 4.2, 1.8], [20, 7.2, 1.7]].map(([cx, cy, r]) => React.createElement("circle", { key: cx, cx, cy, r })),
        React.createElement("rect", { x: 5, y: 18, width: 14, height: 2.8, rx: 1 })),
      React.createElement("circle", { cx: 12, cy: 14, r: 1.4, fill: theme.accent }))), /* @__PURE__ */ React.createElement(
        "button",
        {
          onClick: () => setShowMenu((v) => !v),
          "aria-label": "settings",
          style: { width: 40, height: 40, borderRadius: 12, background: "#fff", border: "none", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 3px rgba(0,0,0,0.08)", cursor: "pointer", fontSize: 18 }
        },
        "\u2699\uFE0F"
      ))
    ), showMenu && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => setShowMenu(false),
        style: {
          position: "fixed",
          inset: 0,
          zIndex: 25,
          background: "rgba(20,26,38,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 340,
            maxHeight: "85vh",
            overflowY: "auto",
            background: "#F3F5F9",
            borderRadius: 18,
            boxShadow: "0 12px 32px rgba(0,0,0,0.25)",
            padding: 18
          }
        },
        React.createElement("div", { style: { display: "flex", direction: "ltr", flexDirection: isRtl ? "row-reverse" : "row", alignItems: "center", justifyContent: "space-between", gap: 10, background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, color: "#fff", borderRadius: 16, padding: 14 } },
  React.createElement("button", { className: "x-btn", onClick: () => setShowMenu(false), "aria-label": isRtl ? "إغلاق" : "Close", style: { width: 34, height: 34, borderRadius: 12, border: "none", cursor: "pointer", fontSize: 16, fontWeight: 700, padding: 0, flexShrink: 0, background: "rgba(255,255,255,0.14)", color: "#fff" } }, "\u2715"),
  React.createElement("div", { dir: isRtl ? "rtl" : "ltr", style: { flex: 1, textAlign: "start" } },
    React.createElement("div", { style: { fontSize: 18, fontWeight: 800 } }, t.settings),
    React.createElement("div", { style: { fontSize: 12, color: theme.gaugeDark, fontWeight: 700 } }, (isRtl ? "آخر نسخة احتياطية: " : "Last backup: ") + (lastBackup || (isRtl ? "لم تتم" : "never"))))),
React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 } },
  [["general","\u{1F310}","عام","General"],["security","\u{1F512}","الأمان والتنبيهات","Security & alerts"],["look","\u{1F3A8}","المظهر","Appearance"],["report","\u{1F4C4}","التقارير","Reports"],["data","\u{1F4BE}","البيانات","Data"],["calc","\u{1F9EE}","الحاسبة","Calculator"]].map(([key, icon, ar, en]) => React.createElement("button", { key, onClick: () => setSettingsPage(key), style: { gridColumn: "auto", minWidth: 0, background: "#fff", border: "none", borderRadius: 16, padding: "12px 10px", textAlign: "start", cursor: "pointer", fontFamily: "inherit", color: "#1F2233", boxShadow: "0 1px 4px rgba(0,0,0,0.07)" } },
    React.createElement("div", { style: { fontSize: 24, minHeight: 36, display: "flex", alignItems: "center" } }, key === "calc" ? React.createElement("svg", { width: 28, height: 28, viewBox: "0 0 24 24" }, React.createElement("rect", { x: 4, y: 2, width: 16, height: 20, rx: 4, fill: theme.from }), React.createElement("rect", { x: 6.5, y: 4.5, width: 11, height: 5, rx: 1.5, fill: theme.gaugeDark }), [[8,13],[12,13],[16,13],[8,17.5],[12,17.5],[16,17.5]].map(([x, y], i) => React.createElement("circle", { key: i, cx: x, cy: y, r: 1.5, fill: i === 5 ? "#2E9E62" : "#fff" }))) : icon),
    React.createElement("div", { style: { fontSize: 13, fontWeight: 800 } }, isRtl ? ar : en),
    React.createElement("div", { style: { fontSize: 11, color: "#8A90A0" } }, { general: (isRtl ? "العربية" : "English") + " · " + currency + " · " + monthStartDay, security: isRtl ? appLockEnabled ? "القفل مفعّل" : "القفل متوقف" : appLockEnabled ? "Lock on" : "Lock off", look: ((THEME_COLORS[themeColor] || THEME_COLORS.orange).name || {})[language], report: isRtl ? "PDF شهري" : "Monthly PDF", data: isRtl ? "نسخ واستعادة" : "Backup & restore", calc: isRtl ? "احسب بسرعة" : "Quick sums" }[key])))),
settingsPage && React.createElement("div", { onClick: () => setSettingsPage(null), style: { position: "fixed", inset: 0, zIndex: 28, background: "rgba(20,26,38,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 } },
  React.createElement("div", { onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 340, maxHeight: "80vh", overflowY: "auto", overscrollBehavior: "contain", background: "#fff", borderRadius: 22, padding: "0 16px 20px", textAlign: "start", boxShadow: "0 18px 44px rgba(0,0,0,0.3)" } },
  React.createElement("div", { style: { position: "sticky", top: 0, zIndex: 2, background: "#fff", display: "flex", direction: "ltr", flexDirection: isRtl ? "row-reverse" : "row", alignItems: "center", gap: 10, padding: "14px 0 10px", borderBottom: "1px solid #F0F1F5" } },
    React.createElement("button", { className: "x-btn", onClick: () => setSettingsPage(null), "aria-label": isRtl ? "إغلاق" : "Close", style: { width: 34, height: 34, borderRadius: 12, border: "none", cursor: "pointer", fontSize: 16, fontWeight: 700, padding: 0, flexShrink: 0, background: "#F3F5F9", color: "#1F2233" } }, "\u2715"),
    React.createElement("div", { style: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: 800, color: "#1F2233" } }, ([["general","\u{1F310}","عام","General"],["security","\u{1F512}","الأمان والتنبيهات","Security & alerts"],["look","\u{1F3A8}","المظهر","Appearance"],["report","\u{1F4C4}","التقارير","Reports"],["data","\u{1F4BE}","البيانات","Data"],["calc","\u{1F9EE}","الحاسبة","Calculator"]].find((r) => r[0] === settingsPage) || [])[isRtl ? 2 : 3]),
    React.createElement("div", { style: { width: 34 } })),
  settingsPage === "general" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#9AA3B2", margin: "10px 0 6px", fontWeight: 600 } }, t.language),
        /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, marginBottom: 12, background: "#F3F5F9", borderRadius: 10, padding: 3 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => changeLanguage("ar"),
            style: { flex: 1, padding: "7px 0", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, background: language === "ar" ? "#fff" : "transparent", color: language === "ar" ? theme.accent : "#8A93A6", boxShadow: language === "ar" ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }
          },
          t.arabic
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => changeLanguage("en"),
            style: { flex: 1, padding: "7px 0", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 700, background: language === "en" ? "#fff" : "transparent", color: language === "en" ? theme.accent : "#8A93A6", boxShadow: language === "en" ? "0 1px 3px rgba(0,0,0,0.08)" : "none" }
          },
          t.english
        )),
        /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#9AA3B2", margin: "10px 0 4px", fontWeight: 600 } }, t.monthStart),
        /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => changeMonthStartDay(monthStartDay - 1),
            style: { width: 26, height: 26, borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", cursor: "pointer", fontSize: 15, lineHeight: 1 }
          },
          "\u2212"
        ), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700, fontSize: 14 } }, monthStartDay), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => changeMonthStartDay(monthStartDay + 1),
            style: { width: 26, height: 26, borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", cursor: "pointer", fontSize: 15, lineHeight: 1 }
          },
          "+"
        )),
        /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, color: "#B0B6C2", marginTop: 4 } }, t.monthStartHint),
        /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setShowPaydayMonthsList(true),
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              width: "100%",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              margin: "14px 0 4px"
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 12, color: "#9AA3B2", fontWeight: 600 } }, t.customizePayday),
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 11, color: theme.accent, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 } }, t.showMonthsList, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 12 } }, isRtl ? "\u2039" : "\u203A"))
        ),
        /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#9AA3B2", margin: "12px 0 6px", fontWeight: 600 } }, t.currency),
        /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 } }, CURRENCIES.map((cur) => /* @__PURE__ */ React.createElement(
          "button",
          {
            key: cur.code,
            onClick: () => changeCurrency(cur.code),
            title: cur[language],
            style: {
              padding: "5px 10px",
              borderRadius: 8,
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
              border: currency === cur.code ? `2px solid ${theme.accent}` : "1px solid #E4E7ED",
              background: currency === cur.code ? `${theme.accent}1a` : "#fff",
              color: currency === cur.code ? theme.accent : "#4a4f5a"
            }
          },
          cur.code
        ))),),
  settingsPage === "security" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14, paddingTop: 10, borderTop: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, fontWeight: 600, color: "#4a4f5a" } }, t.notifications), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: toggleNotifications,
            "aria-label": "toggle notifications",
            style: {
              width: 40,
              height: 22,
              borderRadius: 11,
              border: "none",
              cursor: "pointer",
              background: notificationsEnabled ? theme.accent : "#D8DCE3",
              position: "relative",
              padding: 0,
              transition: "background 0.15s"
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: {
            position: "absolute",
            top: 2,
            [notificationsEnabled ? isRtl ? "left" : "right" : isRtl ? "right" : "left"]: 2,
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
            transition: "left 0.15s, right 0.15s"
          } })
        )),
        /* @__PURE__ */ React.createElement("div", { style: { marginTop: 14, paddingTop: 10, borderTop: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, fontWeight: 600, color: "#4a4f5a" } }, t.appLock), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => appLockEnabled ? requestDisableAppLock() : startEnableAppLock(),
            "aria-label": "toggle app lock",
            style: {
              width: 40,
              height: 22,
              borderRadius: 11,
              border: "none",
              cursor: "pointer",
              background: appLockEnabled ? theme.accent : "#D8DCE3",
              position: "relative",
              padding: 0,
              transition: "background 0.15s"
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: {
            position: "absolute",
            top: 2,
            [appLockEnabled ? isRtl ? "left" : "right" : isRtl ? "right" : "left"]: 2,
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: "#fff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
            transition: "left 0.15s, right 0.15s"
          } })
        )), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, color: "#B0B6C2", marginTop: 4 } }, t.appLockHint), showDisableLockConfirm && /* @__PURE__ */ React.createElement("div", { style: { marginTop: 10, display: "flex", gap: 8, alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 11, color: "#4a463d", flex: 1 } }, t.disableLockConfirm), /* @__PURE__ */ React.createElement("button", { onClick: confirmDisableAppLock, style: { padding: "5px 10px", borderRadius: 8, border: "none", background: "#E64A3B", color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer" } }, t.yesReset), /* @__PURE__ */ React.createElement("button", { onClick: () => setShowDisableLockConfirm(false), style: { padding: "5px 10px", borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", color: "#4a4f5a", fontWeight: 700, fontSize: 11, cursor: "pointer" } }, t.noReset)))),
  settingsPage === "look" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#9AA3B2", margin: "10px 0 8px", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 14 } }, "\u{1F3A8}"), t.appColor),
        /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 10, padding: "0 2px" } }, Object.entries(THEME_COLORS).map(([key, c]) => /* @__PURE__ */ React.createElement(
          "button",
          {
            key,
            onClick: () => changeTheme(key),
            "aria-label": c.name[language],
            title: c.name[language],
            style: {
              width: 28,
              height: 28,
              borderRadius: "50%",
              cursor: "pointer",
              background: `linear-gradient(135deg, ${c.from} 55%, ${c.gaugeDark} 55%)`,
              border: "2px solid #fff",
              boxShadow: themeColor === key ? `0 0 0 3px ${theme.accent}` : "0 1px 3px rgba(0,0,0,0.25)",
              padding: 0,
              color: "#fff",
              fontSize: 17,
              fontWeight: 800,
              textShadow: "0 1px 3px rgba(0,0,0,0.7)",
              width: 36,
              height: 36
            },
            "aria-pressed": themeColor === key
          },
          themeColor === key ? "\u2713" : null
        ))), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 14, textAlign: "center", fontSize: 13, fontWeight: 800, color: "#1F2233" } }, (isRtl ? "اللون المستخدم: " : "In use: ") + ((THEME_COLORS[themeColor] || THEME_COLORS.orange).name[language]))),
  settingsPage === "data" && /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: exportBackup,
            style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              width: "100%",
              marginTop: 14,
              paddingTop: 10,
              borderTop: "1px solid #F0F1F5",
              border: "none",
              borderTopStyle: "solid",
              background: "none",
              cursor: "pointer",
              textAlign: isRtl ? "right" : "left"
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 16 } }, "\u{1F4BE}"),
          /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: "#1E2530" } }, t.backup), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "#9AA3B2" } }, t.backupHint))
        ),
        /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: triggerRestoreBackup,
            style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              width: "100%",
              marginTop: 10,
              paddingTop: 10,
              borderTop: "1px solid #F0F1F5",
              border: "none",
              borderTopStyle: "solid",
              background: "none",
              cursor: "pointer",
              textAlign: isRtl ? "right" : "left"
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 16 } }, "\u{1F4E5}"),
          /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: "#1E2530" } }, t.restoreBackup), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "#9AA3B2" } }, t.restoreHint))
        ),
        /* @__PURE__ */ React.createElement(
          "input",
          {
            ref: restoreInputRef,
            type: "file",
            accept: "application/json,.json",
            onChange: handleRestoreFile,
            style: {
              position: "absolute",
              width: 1,
              height: 1,
              padding: 0,
              margin: -1,
              overflow: "hidden",
              clip: "rect(0,0,0,0)",
              whiteSpace: "nowrap",
              border: 0
            }
          }
        ),
        restoreMessage && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, fontWeight: 700, color: restoreMessage === t.restoreSuccess ? "#2E9E5B" : "#E64A3B", marginTop: 6, textAlign: "center" } }, restoreMessage),
        !confirmReset ? /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setConfirmReset(true),
            style: {
              display: "flex",
              alignItems: "center",
              gap: 8,
              width: "100%",
              marginTop: 10,
              paddingTop: 10,
              borderTop: "1px solid #F0F1F5",
              border: "none",
              borderTopStyle: "solid",
              background: "none",
              cursor: "pointer",
              textAlign: isRtl ? "right" : "left"
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 16 } }, "\u{1F5D1}\uFE0F"),
          /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, fontWeight: 700, color: "#E64A3B" } }, t.resetAll)
        ) : /* @__PURE__ */ React.createElement("div", { style: { marginTop: 10, paddingTop: 10, borderTop: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#4a463d", marginBottom: 8 } }, t.resetConfirm), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: resetAll,
            style: {
              flex: 1,
              padding: "8px 0",
              borderRadius: 9,
              border: "1.5px solid #E64A3B",
              background: "#E64A3B",
              color: "#fff",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer"
            }
          },
          t.yesReset
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setConfirmReset(false),
            style: {
              flex: 1,
              padding: "8px 0",
              borderRadius: 9,
              border: "1.5px solid #E4E7ED",
              background: "#fff",
              color: "#4a4f5a",
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer"
            }
          },
          t.noReset
        )))),
  settingsPage === "data" && React.createElement("details", { style: { marginTop: 16, fontSize: 11, color: "#8A90A0" } }, React.createElement("summary", { style: { fontWeight: 800 } }, isRtl ? "التراخيص" : "Licenses"), React.createElement("pre", { dir: "ltr", style: { whiteSpace: "pre-wrap", textAlign: "left", fontFamily: "inherit" } }, "Category icons: Phosphor Icons (https://phosphoricons.com)\nMIT License\nCopyright (c) 2020-2021 Phosphor Icons\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\n")), settingsPage === "calc" && React.createElement(window.MasroufatCalc, { ar: isRtl, theme }), settingsPage === "report" && renderReportPage()))
      )
    ), showPaydayMonthsList && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => {
          setShowPaydayMonthsList(false);
          setExpandedPaydayMonth(null);
        },
        style: {
          position: "fixed",
          inset: 0,
          zIndex: 30,
          background: "rgba(20,26,38,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 320,
            maxHeight: "80vh",
            overflowY: "auto",
            background: "#fff",
            borderRadius: 18,
            boxShadow: "0 12px 32px rgba(0,0,0,0.25)",
            padding: 18
          }
        },
        /* @__PURE__ */ React.createElement(
          "button",
          { className: "x-btn",
            onClick: () => {
              setShowPaydayMonthsList(false);
              setExpandedPaydayMonth(null);
            },
            "aria-label": "close",
            style: {
              position: "absolute",
              top: 10,
              [isRtl ? "right" : "left"]: 10,
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "none",
              background: "#F3F5F9",
              color: "#8A93A6",
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }
          },
          "\u2715"
        ),
        /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#3A3F4B", marginTop: 4, paddingInlineStart: 36 } }, t.customizePayday),
        /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "#B0B6C2", margin: "4px 0 12px" } }, t.customizePaydayHint),
        /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6 } }, MONTH_NAMES[language].map((name, idx) => {
          const y = now.getFullYear();
          const resolvedDay = resolvePayday(y, idx, monthStartDay, paydayOverrides);
          const hasOverride = paydayOverrides[`${y}-${idx}`] != null;
          const isOpen = expandedPaydayMonth === idx;
          return /* @__PURE__ */ React.createElement("div", { key: idx, style: { border: "1px solid #E4E7ED", borderRadius: 10, overflow: "hidden" } }, /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => setExpandedPaydayMonth(isOpen ? null : idx),
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                padding: "9px 12px",
                background: isOpen ? "#F3F5F9" : "#fff",
                border: "none",
                cursor: "pointer"
              }
            },
            /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, fontWeight: 600, color: "#3A3F4B" } }, name),
            /* @__PURE__ */ React.createElement("span", { style: { display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontSize: 12, fontWeight: 700, color: hasOverride ? theme.accent : "#9AA3B2" } }, resolvedDay), !hasOverride && /* @__PURE__ */ React.createElement("span", { style: { fontSize: 9, color: "#B0B6C2", background: "#F3F5F9", padding: "2px 6px", borderRadius: 6 } }, t.defaultBadge), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 10, color: "#B0B6C2" } }, isOpen ? "\u25B2" : "\u25BC"))
          ), isOpen && /* @__PURE__ */ React.createElement("div", { style: { padding: "10px 12px", background: "#FAFBFC", borderTop: "1px solid #E4E7ED" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 6 } }, Array.from({ length: daysInMonthTop(y, idx) }, (_, i) => i + 1).map((day) => /* @__PURE__ */ React.createElement(
            "button",
            {
              key: day,
              onClick: () => {
                setPaydayForPeriod(y, idx, day);
                setExpandedPaydayMonth(null);
              },
              className: "amount-num",
              style: {
                width: 30,
                height: 30,
                borderRadius: 8,
                cursor: "pointer",
                border: day === resolvedDay ? "none" : "1px solid #E4E7ED",
                background: day === resolvedDay ? theme.accent : "#fff",
                color: day === resolvedDay ? "#fff" : "#3A3F4B",
                fontSize: 12,
                fontWeight: 700
              }
            },
            day
          ))), hasOverride && /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => {
                resetPaydayForPeriod(y, idx);
                setExpandedPaydayMonth(null);
              },
              style: { marginTop: 8, fontSize: 11, color: theme.accent, background: "none", border: "none", cursor: "pointer", fontWeight: 600 }
            },
            "\u21BA ",
            t.resetPayday
          )));
        }))
      )
    ), /* @__PURE__ */ React.createElement("div", { ref: cardAnchor, "aria-hidden": true }), /* @__PURE__ */ React.createElement("div", { ref: cardRef, "data-compact": compactCard ? "1" : "0", onTransitionEnd: (e) => { if (!compactCard && e.propertyName === "max-height") { cardSize.current.height = 0; setCardGap(0); } }, style: {
      position: "sticky",
      top: headerH,
      zIndex: 5,
      background: `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`,
      borderRadius: 20,
      padding: compactCard ? "10px 20px" : 20,
      transition: "padding 0.38s cubic-bezier(0.4, 0, 0.2, 1)",
      color: "#fff",
      boxShadow: `0 8px 20px ${theme.soft}`
    } }, (() => {
      const h = React.createElement;
      const low = isLowBalance && showBalance;
      const ease = "0.38s cubic-bezier(0.4, 0, 0.2, 1)";
      const fold = (open, height, child) => h("div", { style: { maxHeight: open ? height : 0, opacity: open ? 1 : 0, transform: open ? "none" : "translateY(-8px)", overflow: "hidden", visibility: open ? "visible" : "hidden", transition: `max-height ${ease}, opacity ${ease}, transform ${ease}, visibility ${ease}` } }, child);
      const value = showBalance ? `${balance < 0 ? "-" : ""}${fmt(Math.abs(balance))}` : "\u2022\u2022\u2022\u2022\u2022\u2022";
      const size = value.length > 9 ? 28 : value.length > 7 ? 33 : 40;
            const cell = (arrow, label, amount, onClick) => h(onClick ? "button" : "div", { onClick, style: { flex: "1 1 0", minWidth: 0, height: 74, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, margin: 0, padding: "0 8px", borderRadius: 16, border: onClick ? "1px solid rgba(255,255,255,0.45)" : "1px solid transparent", background: onClick ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.09)", boxShadow: onClick ? "0 3px 0 rgba(0,0,0,0.3)" : "none", color: "#fff", fontFamily: "inherit", lineHeight: 1.4, cursor: onClick ? "pointer" : "default" } },
        h("div", { style: { fontSize: 14, fontWeight: 600 } }, arrow + " " + label + (onClick ? (isRtl ? "  \u2039" : "  \u203A") : "")),
        h("div", { className: "amount-num", style: { fontSize: 18, fontWeight: 800, whiteSpace: "nowrap" } }, showBalance ? currency + " " + fmt(amount) : "\u2022\u2022\u2022\u2022\u2022\u2022"));
      return h(React.Fragment, null,
        h("button", { onClick: () => setShowBalance((v) => !v), "aria-label": showBalance ? "hide balance" : "show balance", style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%", background: "none", border: "none", padding: 0, color: "#fff", fontFamily: "inherit", textAlign: "start", cursor: "pointer" } },
          h("div", { style: { minWidth: 0 } },
            h("div", { style: { fontSize: 15, opacity: 0.75 } }, t.totalBalance),
            h("div", { className: "amount-num", style: { fontSize: size, letterSpacing: showBalance ? "normal" : 3, fontWeight: 800, lineHeight: 1.3, color: low ? "#D50000" : "#fff", textShadow: low ? "0 0 3px rgba(255,255,255,0.95), 0 0 8px rgba(255,255,255,0.7)" : "none" } }, value, showBalance && h("span", { style: { fontSize: 16, marginInlineStart: 6 } }, currency)),
            isViewingCurrentPeriod && daysRemaining != null && fold(!compactCard, 32, h("div", { className: "amount-num", style: { fontSize: 13, fontWeight: 700, color: theme.gaugeDark, marginTop: 2 } }, formatDaysLeft(daysRemaining, language)))),
          h("svg", { viewBox: "0 0 96 96", style: { flexShrink: 0, width: compactCard ? 68 : 96, height: compactCard ? 68 : 96, transition: `width ${ease}, height ${ease}` } },
            h("circle", { cx: 48, cy: 48, r: 39, fill: "none", stroke: "rgba(255,255,255,0.16)", strokeWidth: 10 }),
            balancePct > 0 && h("circle", { cx: 48, cy: 48, r: 39, fill: "none", stroke: theme.gaugeDark, strokeWidth: 10, strokeLinecap: "round", strokeDasharray: 2 * Math.PI * 39, strokeDashoffset: 2 * Math.PI * 39 * (1 - balancePct), transform: "rotate(-90 48 48)", style: { transition: "stroke-dashoffset 0.4s ease" } }),
            showBalance ? h("text", { x: 48, y: 54, textAnchor: "middle", fill: "#fff", fontSize: 18, fontWeight: 800, direction: "ltr" }, Math.round(balancePct * 100) + "%")
              // Crossed-out eye: the balance is hidden.
              : h("path", { d: "M3 3l18 18M10.6 5.2A10 10 0 0 1 22 12a13 13 0 0 1-3 3.6M6.5 6.6A13 13 0 0 0 2 12s3.5 7 10 7a9 9 0 0 0 4-.9M9.9 10a3 3 0 0 0 4.1 4.2", transform: "translate(33 33) scale(1.25)", fill: "none", stroke: "#fff", strokeWidth: 2, strokeLinecap: "round" }))),
        fold(!compactCard, 110, h("div", { style: { display: "flex", gap: 12, marginTop: 14, paddingBottom: 3 } },
          cell("\u2193", t.income, monthIncomeTotal, openIncomeSheet),
          cell("\u2191", t.expense, monthExpenseTotal))));
    })()), renderReportReminder(), renderTodaySheet(), renderMore(), cardGap > 0 && /* @__PURE__ */ React.createElement("div", { "aria-hidden": true, style: { height: cardGap } }), loading && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#8A93A6", marginTop: 10, textAlign: "center" } }, t.loading), loadError && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#E64A3B", marginTop: 10, textAlign: "center" } }, t.loadErr), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 16 } }, /* @__PURE__ */ React.createElement("div", { style: {
      display: "flex",
      alignItems: "center",
      gap: 10,
      background: "#fff",
      borderRadius: 14,
      padding: "10px 14px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.06)"
    } }, /* @__PURE__ */ React.createElement("span", { style: { color: theme.accent, fontSize: 15 } }, "\u{1F50D}"), /* @__PURE__ */ React.createElement(
      "input",
      {
        type: "text",
        value: searchQuery,
        onChange: (e) => setSearchQuery(e.target.value),
        placeholder: t.search,
        style: {
          flex: 1,
          border: "none",
          outline: "none",
          background: "transparent",
          fontSize: 14,
          color: "#1E2530",
          fontFamily: "inherit"
        }
      }
    ), searchQuery && /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => setSearchQuery(""),
        "aria-label": "clear search",
        style: { background: "none", border: "none", color: "#C7CCD6", fontSize: 14, cursor: "pointer", padding: 0 }
      },
      "\u2715"
    ))), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 16 } }, groupedByDay.length === 0 && !loading && /* @__PURE__ */ React.createElement("div", { style: {
      textAlign: "center",
      color: "#9AA3B2",
      fontSize: 14,
      padding: "30px 0",
      background: "#fff",
      borderRadius: 16,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      flexWrap: "wrap"
    } }, /* @__PURE__ */ React.createElement("span", null, t.noTxBefore), /* @__PURE__ */ React.createElement("span", { style: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      width: 22,
      height: 22,
      borderRadius: "50%",
      background: theme.accent,
      color: "#fff",
      fontSize: 14,
      fontWeight: 700,
      lineHeight: 1
    } }, "+"), t.noTxAfter && /* @__PURE__ */ React.createElement("span", null, t.noTxAfter)), groupedByDay.map(([day, items]) => {
      const dayTotal = items.reduce((s, x) => s + x.amount, 0);
      const yesterday = new Date(new Date(todayStr() + "T12:00:00Z").getTime() - 864e5).toISOString().slice(0, 10);
      return React.createElement("div", { key: day, style: { marginBottom: 14 } },
        React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 6px 8px" } },
          React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: "#1F2233" } }, day === yesterday ? isRtl ? "أمس" : "Yesterday" : formatTxDate(day, language)),
          React.createElement("div", { className: "amount-num", style: { fontSize: 12, fontWeight: 800, color: "#C9372C", background: "#FDECEC", borderRadius: 20, padding: "3px 10px" } }, currency, " ", fmt(dayTotal))),
        React.createElement("div", { style: { background: "#fff", borderRadius: 18, overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" } }, items.map((x, i) => {
        const c = dynCatById[x.category] || catById.other;
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: x.id,
            role: "button",
            tabIndex: 0,
            onClick: () => setViewingExpenseId(x.id),
            style: {
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 14px",
              borderTop: i > 0 ? "1px solid #F5F6F9" : "none"
            }
          },
          /* @__PURE__ */ React.createElement("div", { style: {
            width: 38,
            height: 38,
            borderRadius: 14,
            flexShrink: 0,
            background: `${c.color}1A`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 17
          } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c, size: 19, color: c.color })),
          /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0, textAlign: isRtl ? "right" : "left" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 600 } }, catLabel(c)), x.note && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#9AA3B2", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, x.note)),
          /* @__PURE__ */ React.createElement("div", { className: "amount-num", style: { fontSize: 14, fontWeight: 700, minWidth: 64, textAlign: "left", color: "#E64A3B" } }, "-", fmt(x.amount))
        );
      })));
    }))),
    /* @__PURE__ */ React.createElement("div", { style: { position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: 460, margin: "0 auto", height: 78 } }, /* @__PURE__ */ React.createElement(
      "svg",
      {
        width: "100%",
        height: "78",
        viewBox: "0 0 460 78",
        preserveAspectRatio: "none",
        style: { display: "block", position: "absolute", inset: 0, filter: "drop-shadow(0 -3px 10px rgba(0,0,0,0.08))" }
      },
      /* @__PURE__ */ React.createElement("path", { d: "M0,0 H148 C174,0 174,52 230,52 C286,52 286,0 312,0 H460 V78 H0 Z", fill: theme.nav || theme.accent })
    ), /* @__PURE__ */ React.createElement("div", { style: {
      position: "absolute",
      inset: 0,
      display: "grid",
      gridTemplateColumns: "repeat(5, 1fr)",
      alignItems: "flex-end",
      paddingBottom: 8,
      position: "relative"
    } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": true, style: { position: "absolute", top: 0, insetInlineStart: { m: "6%", c: "26%", t: "66%", h: "86%" }[activeNav()], width: "8%", height: 4, borderRadius: 4, background: theme.gaugeDark, boxShadow: `0 0 10px ${theme.gaugeDark}`, transition: "inset-inline-start 0.18s cubic-bezier(0.4, 0, 0.2, 1)", pointerEvents: "none" } }), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => pickNav("m", openMore),
        className: "nav-key",
        style: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: 63, background: "none", border: "none", transition: "color 0.18s ease", color: activeNav() === "m" ? theme.gaugeDark : "#9BA1B8", fontSize: 11, lineHeight: 1.15, textAlign: "center", fontWeight: 700, cursor: "pointer", padding: 0 }
      },
      /* @__PURE__ */ React.createElement("div", { className: "nav-cap" }, React.createElement("span", { style: { position: "relative", display: "inline-flex" } }, navIcon("m"), (dueAlerts().length > 0 || advisorNews().length > 0) && redDot())),
      t.more
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => pickNav("c", openPlanner),
        className: "nav-key",
        style: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: 63, background: "none", border: "none", transition: "color 0.18s ease", color: activeNav() === "c" ? theme.gaugeDark : "#9BA1B8", fontSize: 11, lineHeight: 1.15, textAlign: "center", fontWeight: 700, cursor: "pointer", padding: 0 }
      },
      /* @__PURE__ */ React.createElement("div", { className: "nav-cap" }, navIcon("c")),
      t.planner
    ), /* @__PURE__ */ React.createElement("div", null), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => pickNav("t", openSchedules),
        className: "nav-key",
        style: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: 63, background: "none", border: "none", transition: "color 0.18s ease", color: activeNav() === "t" ? theme.gaugeDark : "#9BA1B8", fontSize: 11, lineHeight: 1.15, textAlign: "center", fontWeight: 700, cursor: "pointer", padding: 0 }
      },
      /* @__PURE__ */ React.createElement("div", { className: "nav-cap" }, navIcon("t")),
      t.schedules
    ), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => pickNav("h", goHome),
        className: "nav-key",
        style: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: 63, background: "none", border: "none", transition: "color 0.18s ease", color: activeNav() === "h" ? theme.gaugeDark : "#9BA1B8", fontSize: 11, lineHeight: 1.15, textAlign: "center", fontWeight: 700, cursor: "pointer", padding: 0 }
      },
      /* @__PURE__ */ React.createElement("div", { className: "nav-cap" }, navIcon("h")),
      t.home
    )), /* @__PURE__ */ React.createElement(
      "button",
      {
        onClick: () => {
          setEditingId(null);
          setAmount("");
          setNote("");
          setDate(todayStr());
          setCategory(null);
          setCategoryError(false);
          setShowAddSheet(true);
          setAddTab("expense");
          setAmountError(false);
        },
        "aria-label": "add",
        className: "fab-add",
        style: {
          position: "absolute",
          top: -22,
          left: "calc(50% - 29px)",
          width: 58,
          height: 58,
          borderRadius: "50%",
          border: "4px solid #fff",
          color: "#fff",
          cursor: "pointer",
          padding: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }
      },
      /* @__PURE__ */ React.createElement("svg", { width: "26", height: "26", viewBox: "0 0 24 24", "aria-hidden": "true", style: { display: "block", filter: "drop-shadow(0 1px 1px rgba(0,0,0,0.25))" } }, /* @__PURE__ */ React.createElement("path", { d: "M3 12h18M12 3v18", stroke: "#fff", strokeWidth: "5", strokeLinecap: "round", fill: "none" }))
    )),
    showPlanner && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => {
          setShowPlanner(false);
          setPlannerCategoryFilter(null);
        },
        style: { position: "fixed", inset: 0, background: "rgba(20,26,38,0.45)", display: "flex", alignItems: "flex-end", zIndex: 20 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "planner-sheet",
          onClick: (e) => e.stopPropagation(),
          style: { position: "relative", width: "100%", maxWidth: 460, margin: "0 auto", background: "#fff", borderRadius: "20px 20px 0 0", maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden" }
        },
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "18px 18px 0", borderBottom: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          { className: "x-btn",
            onClick: () => {
              setShowPlanner(false);
              setPlannerCategoryFilter(null);
            },
            "aria-label": "close",
            style: {
              position: "absolute",
              top: 14,
              [isRtl ? "right" : "left"]: 14,
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "none",
              background: "#F3F5F9",
              color: "#8A93A6",
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1
            }
          },
          "\u2715"
        ), /* @__PURE__ */ React.createElement("div", { style: { width: 40, height: 4, background: "#E4E7ED", borderRadius: 2, margin: "0 auto 16px" } }), /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 700, fontSize: 16, marginBottom: 14, textAlign: "center" } }, plannerMode === "planner" ? t.planner : t.schedules), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4, marginBottom: 16, justifyContent: "center" } }, (plannerMode === "planner" ? [
          { id: "current", icon: "\u{1F5D3}\uFE0F", label: t.tabCurrent },
          { id: "past", icon: "\u{1F4C5}", label: t.tabPast }
        ] : [
          { id: "years", icon: "\u{1F4C1}", label: t.tabYears },
          { id: "custom", icon: "\u{1F39A}\uFE0F", label: t.tabCustom },
          { id: "facts", icon: "\u{1F4B5}", label: t.tabFacts }
        ]).map((tab) => /* @__PURE__ */ React.createElement(
          "button",
          {
            key: tab.id,
            onClick: () => {
              setPlannerTab(tab.id);
              setPlannerCategoryFilter(null);
            },
            style: {
              flex: "1 1 0",
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              padding: "8px 4px",
              borderRadius: 14,
              cursor: "pointer",
              whiteSpace: "nowrap",
              border: "none",
              background: plannerTab === tab.id ? "linear-gradient(135deg,#1C1F30,#2E3350)" : "#F3F4F8",
              color: plannerTab === tab.id ? theme.gaugeDark : "#8A90A0"
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 18 } }, tab.icon),
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 11, fontWeight: 700 } }, tab.label)
        ))), plannerTab === "current" && /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", fontWeight: 600, fontSize: 14, marginBottom: 14 } }, MONTH_NAMES[language][plannerMonth], " ", plannerYear), plannerTab === "past" && /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 14, direction: "ltr", flexDirection: isRtl ? "row" : "row-reverse" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => shiftPlannerMonth(1),
            "aria-label": isRtl ? "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u062C\u0627\u064A" : "Next month",
            style: { background: "#F3F5F9", border: "none", borderRadius: 8, width: 28, height: 28, fontSize: 14, cursor: "pointer" }
          },
          isRtl ? "\u2039" : "\u203A"
        ), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14, minWidth: 110, textAlign: "center", direction: isRtl ? "rtl" : "ltr" } }, MONTH_NAMES[language][plannerMonth], " ", plannerYear), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => shiftPlannerMonth(-1),
            "aria-label": isRtl ? "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u0644\u064A \u0641\u0627\u062A" : "Previous month",
            style: { background: "#F3F5F9", border: "none", borderRadius: 8, width: 28, height: 28, fontSize: 14, cursor: "pointer" }
          },
          isRtl ? "\u203A" : "\u2039"
        )), plannerTab === "years" && /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 14, direction: "ltr", flexDirection: isRtl ? "row" : "row-reverse" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setPlannerYearOnly((y) => y + 1),
            "aria-label": isRtl ? "\u0627\u0644\u0633\u0646\u0629 \u0627\u0644\u062C\u0627\u064A\u0629" : "Next year",
            style: { background: "#F3F5F9", border: "none", borderRadius: 8, width: 28, height: 28, fontSize: 14, cursor: "pointer" }
          },
          isRtl ? "\u2039" : "\u203A"
        ), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 600, fontSize: 14, minWidth: 60, textAlign: "center" } }, plannerYearOnly), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setPlannerYearOnly((y) => y - 1),
            "aria-label": isRtl ? "\u0627\u0644\u0633\u0646\u0629 \u0627\u0644\u0644\u064A \u0641\u0627\u062A\u062A" : "Previous year",
            style: { background: "#F3F5F9", border: "none", borderRadius: 8, width: 28, height: 28, fontSize: 14, cursor: "pointer" }
          },
          isRtl ? "\u203A" : "\u2039"
        )), plannerTab === "custom" && /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 14 } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 12, color: "#8A93A6" } }, t.fromDate), /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "date",
            value: customStart,
            onChange: (e) => setCustomStart(e.target.value),
            style: { padding: "6px 8px", borderRadius: 8, border: "1px solid #E4E7ED", fontSize: 12, color: "#4a463d" }
          }
        ), /* @__PURE__ */ React.createElement("span", { style: { fontSize: 12, color: "#8A93A6" } }, t.toDate), /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "date",
            value: customEnd,
            onChange: (e) => setCustomEnd(e.target.value),
            style: { padding: "6px 8px", borderRadius: 8, border: "1px solid #E4E7ED", fontSize: 12, color: "#4a463d" }
          }
        ))),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "14px 18px 24px" } }, plannerTab === "facts" ? /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } }, /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factAllExpense), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700, color: "#E64A3B" } }, currency, " ", fmt(financialFacts.allTimeExpenseTotal))), /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factAllIncome), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700, color: "#2E9E5B" } }, currency, " ", fmt(financialFacts.allTimeIncomeTotal))), /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factAvgMonthly), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700 } }, currency, " ", fmt(financialFacts.avgMonthly))), financialFacts.topCategory && /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factTopCategory), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 700, display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c: financialFacts.topCategory, size: 16, color: financialFacts.topCategory.color }), " ", catLabel(financialFacts.topCategory), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { color: "#8A93A6", fontWeight: 400 } }, "(", currency, " ", fmt(financialFacts.topCategoryTotal), ")"))), /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factTxCount), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700 } }, financialFacts.transactionsCount))) : plannerCategoryBreakdown.length === 0 ? /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", color: "#9AA3B2", fontSize: 14, padding: "20px 0" } }, t.noExpensesMonth) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(DonutChart, { rounded: true, data: plannerCategoryBreakdown, onSelect: setPlannerCategoryFilter }, /* @__PURE__ */ React.createElement("div", { style: { width: 118, textAlign: "center", lineHeight: 1.25 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, color: "#8A93A6" } }, t.plannerTotalExpense), /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "amount-num",
            style: { fontSize: fmt(plannerExpenseTotal).length > 8 ? 16 : 22, fontWeight: 800, color: theme.accent }
          },
          fmt(plannerExpenseTotal),
          " ",
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 9, fontWeight: 700 } }, currency)
        ), /* @__PURE__ */ React.createElement("div", { style: { width: 36, height: 1, background: "#E4E7ED", margin: "6px auto" } }), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, color: "#8A93A6" } }, t.plannerRemaining), /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "amount-num",
            style: {
              fontSize: fmt(Math.abs(plannerRemaining)).length > 8 ? 12 : 15,
              fontWeight: 800,
              color: plannerRemaining < 0 ? "#E64A3B" : "#3A3F4B"
            }
          },
          plannerRemaining < 0 ? "-" : "",
          fmt(Math.abs(plannerRemaining)),
          " ",
          /* @__PURE__ */ React.createElement("span", { style: { fontSize: 9, fontWeight: 700 } }, currency)
        ))), plannerCategoryBreakdown.length > 0 && React.createElement("div", { style: { marginTop: 12, border: "1px solid #ECEDF3", borderRadius: 18, overflow: "hidden", boxShadow: "0 4px 16px rgba(28,31,48,0.06)" } }, plannerCategoryBreakdown.map((c, i) => React.createElement("div", { key: c.id, onClick: () => setPlannerCategoryFilter(c.id), style: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", cursor: "pointer", borderTop: i ? "1px solid #F0F1F5" : "none" } },
          React.createElement("span", { style: { width: 36, height: 36, borderRadius: 12, background: c.color + "1F", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, React.createElement(CatIconOrEmoji, { c, size: 16, color: c.color })),
          React.createElement("span", { style: { flex: 1, minWidth: 0, fontSize: 14, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, catLabel(c)),
          React.createElement("span", { className: "amount-num", style: { fontSize: 14, fontWeight: 800, whiteSpace: "nowrap" } }, currency, " ", fmt(c.total)),
          React.createElement("span", { className: "amount-num", style: { minWidth: 40, textAlign: "center", borderRadius: 8, padding: "2px 4px", fontSize: 11, fontWeight: 800, background: c.color + "1F", color: c.color } }, Math.round(c.total / plannerExpenseTotal * 100), "%"))))))
      )
    ),
    showPlanner && plannerCategoryFilter && plannerFilteredCategory && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => setPlannerCategoryFilter(null),
        style: { position: "fixed", inset: 0, zIndex: 20, background: "rgba(20,26,38,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "planner-sheet",
          onClick: (e) => e.stopPropagation(),
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 360,
            maxHeight: "80vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            background: "#fff",
            borderRadius: 18,
            boxShadow: "0 12px 32px rgba(0,0,0,0.25)"
          }
        },
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "18px 18px 14px", borderBottom: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          { className: "x-btn",
            onClick: () => setPlannerCategoryFilter(null),
            "aria-label": "close",
            style: {
              position: "absolute",
              top: 10,
              [isRtl ? "right" : "left"]: 10,
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "none",
              background: "#F3F5F9",
              color: "#8A93A6",
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }
          },
          "\u2715"
        ), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10, marginTop: 4, paddingInlineStart: 36 } }, /* @__PURE__ */ React.createElement("div", { style: {
          width: 40,
          height: 40,
          borderRadius: "50%",
          flexShrink: 0,
          background: `${plannerFilteredCategory.color}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c: plannerFilteredCategory, size: 20, color: plannerFilteredCategory.color })), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0, fontSize: 15, fontWeight: 700 } }, catLabel(plannerFilteredCategory)), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontSize: 15, fontWeight: 700, color: plannerFilteredCategory.color } }, currency, " ", fmt(plannerFilteredCategoryTotal)))),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "14px 18px 8px" } }, plannerCategoryFilteredGroups.map(([day, items]) => {
          const dayTotal = items.reduce((sum, x) => sum + x.amount, 0);
          return /* @__PURE__ */ React.createElement("div", { key: day, style: { background: "#FAFBFC", border: "1px solid #F0F1F5", borderRadius: 14, marginBottom: 10, overflow: "hidden" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, fontWeight: 800, color: "#1F2233" } }, formatTxDate(day, language)), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontSize: 13, fontWeight: 700, color: "#E64A3B" } }, currency, " ", fmt(dayTotal))), items.map((x, i) => /* @__PURE__ */ React.createElement(
            "div",
            {
              key: x.id,
              onClick: () => setViewingExpenseId(x.id),
              style: {
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderTop: i > 0 ? "1px solid #F5F6F9" : "none",
                cursor: "pointer"
              }
            },
            /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0, textAlign: isRtl ? "right" : "left" } }, x.note ? /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: "#5A6072", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, x.note) : /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: "#C7CCD6" } }, t.noNote)),
            /* @__PURE__ */ React.createElement("div", { className: "amount-num", style: { fontSize: 13, fontWeight: 700, color: "#E64A3B" } }, "-", fmt(x.amount))
          )));
        }))
      )
    ),
    showIncomeSheet && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => setShowIncomeSheet(false),
        style: { position: "fixed", inset: 0, background: "rgba(20,26,38,0.45)", display: "flex", alignItems: "flex-end", zIndex: 20 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          className: "planner-sheet",
          onClick: (e) => e.stopPropagation(),
          style: { width: "100%", maxWidth: 460, margin: "0 auto", background: "#fff", borderRadius: "20px 20px 0 0", padding: "18px 18px 24px", maxHeight: "85vh", overflowY: "auto" }
        },
        React.createElement("div", { style: { position: "sticky", top: -18, zIndex: 2, background: "#fff", margin: "-18px -18px 14px", padding: "18px 18px 12px", borderBottom: "1px solid #F0F1F5" } },
        React.createElement("button", { className: "x-btn", onClick: () => setShowIncomeSheet(false), "aria-label": isRtl ? "إغلاق" : "Close", style: { position: "absolute", top: 16, [isRtl ? "right" : "left"]: 16, width: 36, height: 36, borderRadius: 12, border: "none", background: "#F3F5F9", color: "#1F2233", fontSize: 18, fontWeight: 700, lineHeight: 1, padding: 0, cursor: "pointer" } }, "\u2715"),
        /* @__PURE__ */ React.createElement("div", { style: { width: 40, height: 4, background: "#E4E7ED", borderRadius: 2, margin: "0 auto 16px" } }),
        /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 700, fontSize: 16, marginBottom: 4, textAlign: "center" } }, t.incomeListTitle),
        /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 10, direction: "ltr", flexDirection: isRtl ? "row" : "row-reverse" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => shiftIncomeMonth(1),
            "aria-label": isRtl ? "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u062C\u0627\u064A" : "Next month",
            style: { background: "#F3F5F9", border: "none", borderRadius: 8, width: 28, height: 28, fontSize: 14, cursor: "pointer" }
          },
          isRtl ? "\u2039" : "\u203A"
        ), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14, minWidth: 110, textAlign: "center", direction: isRtl ? "rtl" : "ltr" } }, MONTH_NAMES[language][incomeMonth], " ", incomeYear), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => shiftIncomeMonth(-1),
            "aria-label": isRtl ? "\u0627\u0644\u0634\u0647\u0631 \u0627\u0644\u0644\u064A \u0641\u0627\u062A" : "Previous month",
            style: { background: "#F3F5F9", border: "none", borderRadius: 8, width: 28, height: 28, fontSize: 14, cursor: "pointer" }
          },
          isRtl ? "\u203A" : "\u2039"
        ))),
        sortedIncomeSheetIncomes.length === 0 ? /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", color: "#9AA3B2", fontSize: 14, padding: "20px 0" } }, t.noIncomeMonth) : (() => {
          const h = React.createElement;
          const colors = [theme.accent, "#475A66", "#7E57C2", "#8D6E63", "#EC407A", "#1F6FD1", "#7CB342"];
          const bySize = [...sortedIncomeSheetIncomes].sort((a, b) => b.amount - a.amount);
          // The biggest income takes the accent colour; the list itself stays ordered by date.
          const slices = sortedIncomeSheetIncomes.map((x) => ({ id: x.id, total: x.amount, color: colors[bySize.indexOf(x) % colors.length] }));
          const totalText = fmt(incomeSheetTotal);
          const wallet = h("svg", { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: theme.accent, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
            h("path", { d: "M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12M16 13h.01" }));
          return h(React.Fragment, null,
            h(DonutChart, { data: slices, onSelect: setViewingIncomeId },
              h("div", { style: { display: "flex", flexDirection: "column", alignItems: "center" } },
              h("div", { style: { fontSize: 12, color: "#8A90A0" } }, isRtl ? "إجمالي الدخل" : "Total income"),
              h("div", { className: "amount-num", style: { fontSize: totalText.length > 8 ? 18 : 24, fontWeight: 800, color: "#2E9E5B" } }, totalText),
              h("div", { style: { fontSize: 12, color: "#8A90A0" } }, currency))),
            h("div", { style: { marginTop: 14, border: "1px solid #ECEDF3", borderRadius: 18, overflow: "hidden", boxShadow: "0 4px 16px rgba(28,31,48,0.06)" } }, sortedIncomeSheetIncomes.map((x, i) =>
              h("div", { key: x.id, role: "button", tabIndex: 0, onClick: () => setViewingIncomeId(x.id), style: { display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", cursor: "pointer", borderTop: i ? "1px solid #F0F1F5" : "none" } },
                h("span", { style: { width: 36, height: 36, borderRadius: 12, background: theme.accent + "1A", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, wallet),
                h("div", { style: { flex: 1, minWidth: 0, textAlign: isRtl ? "right" : "left" } },
                  h("div", { style: { fontSize: 14, fontWeight: 800, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, x.note || (isRtl ? "دخل" : "Income")),
                  h("div", { style: { fontSize: 11, color: "#9AA3B2" } }, formatTxDate(x.date, language))),
                h("span", { className: "amount-num", style: { fontSize: 14, fontWeight: 800, color: "#1F2233", whiteSpace: "nowrap" } }, "+", fmt(x.amount)),
                h("span", { className: "amount-num", style: { minWidth: 40, textAlign: "center", borderRadius: 8, padding: "2px 4px", fontSize: 11, fontWeight: 800, background: slices[i].color + "1F", color: slices[i].color } }, Math.round(x.amount / (incomeSheetTotal || 1) * 100), "%"))))); 
        })()
      )
    ),
    viewingExpenseId && (() => {
      const x = expenses.find((e) => e.id === viewingExpenseId);
      if (!x) return null;
      const c = dynCatById[x.category] || catById.other;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: () => setViewingExpenseId(null),
          style: {
            position: "fixed",
            inset: 0,
            background: "rgba(20,26,38,0.45)",
            zIndex: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            style: { position: "relative", width: "100%", maxWidth: 340, background: "#fff", borderRadius: 18, boxShadow: "0 12px 32px rgba(0,0,0,0.25)", padding: 18 }
          },
          /* @__PURE__ */ React.createElement(
            "button",
            { className: "x-btn",
              onClick: () => setViewingExpenseId(null),
              "aria-label": "close",
              style: {
                position: "absolute",
                top: 10,
                [isRtl ? "right" : "left"]: 10,
                width: 28,
                height: 28,
                borderRadius: "50%",
                border: "none",
                background: "#F3F5F9",
                color: "#8A93A6",
                fontSize: 15,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }
            },
            "\u2715"
          ),
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", marginTop: 10, marginBottom: 18 } }, /* @__PURE__ */ React.createElement("div", { style: { width: 72, height: 72, borderRadius: "50%", background: `${c.color}1A`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c, size: 34, color: c.color })), /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 700, fontSize: 18, marginTop: 10 } }, catLabel(c))),
          /* @__PURE__ */ React.createElement("div", { style: { borderTop: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailCategory), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14 } }, t.expense)), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailAmount), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 600, fontSize: 14 } }, currency, " ", fmt(x.amount))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailDate), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14 } }, formatTxDate(x.date, language))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailNote), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14 } }, x.note || t.noNote))),
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 10, marginTop: 18 } }, /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => startEditExpense(x),
              style: { flex: 1, padding: "13px", borderRadius: 12, border: "none", background: theme.accent, color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }
            },
            t.edit
          ), /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => {
                removeExpense(x.id);
                setViewingExpenseId(null);
              },
              "aria-label": "delete",
              style: { width: 52, borderRadius: 12, border: "none", background: "#E64A3B", color: "#fff", fontSize: 20, cursor: "pointer" }
            },
            "\u{1F5D1}"
          ))
        )
      );
    })(),
    viewingIncomeId && (() => {
      const x = incomes.find((e) => e.id === viewingIncomeId);
      if (!x) return null;
      return /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: () => setViewingIncomeId(null),
          style: {
            position: "fixed",
            inset: 0,
            background: "rgba(20,26,38,0.45)",
            zIndex: 30,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20
          }
        },
        /* @__PURE__ */ React.createElement(
          "div",
          {
            onClick: (e) => e.stopPropagation(),
            style: { position: "relative", width: "100%", maxWidth: 340, background: "#fff", borderRadius: 18, boxShadow: "0 12px 32px rgba(0,0,0,0.25)", padding: 18 }
          },
          /* @__PURE__ */ React.createElement(
            "button",
            { className: "x-btn",
              onClick: () => setViewingIncomeId(null),
              "aria-label": "close",
              style: {
                position: "absolute",
                top: 10,
                [isRtl ? "right" : "left"]: 10,
                width: 28,
                height: 28,
                borderRadius: "50%",
                border: "none",
                background: "#F3F5F9",
                color: "#8A93A6",
                fontSize: 15,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }
            },
            "\u2715"
          ),
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", marginTop: 10, marginBottom: 18 } }, /* @__PURE__ */ React.createElement("div", { style: { width: 72, height: 72, borderRadius: "50%", background: theme.accent + "1A", display: "flex", alignItems: "center", justifyContent: "center" } }, React.createElement("svg", { width: 34, height: 34, viewBox: "0 0 24 24", fill: "none", stroke: theme.accent, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, React.createElement("path", { d: "M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h12M16 13h.01" }))), /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 700, fontSize: 18, marginTop: 10 } }, t.income)),
          /* @__PURE__ */ React.createElement("div", { style: { borderTop: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailCategory), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14 } }, t.income)), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailAmount), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 600, fontSize: 14 } }, currency, " ", fmt(x.amount))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailDate), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14 } }, formatTxDate(x.date, language))), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", padding: "14px 4px" } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontSize: 13 } }, t.detailNote), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 600, fontSize: 14 } }, x.note || t.noNote))),
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 10, marginTop: 18 } }, /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => startEditIncome(x),
              style: { flex: 1, padding: "13px", borderRadius: 12, border: "none", background: theme.accent, color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer" }
            },
            t.edit
          ), /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => {
                removeIncome(x.id);
                setViewingIncomeId(null);
              },
              "aria-label": "delete",
              style: { width: 52, borderRadius: 12, border: "none", background: "#E64A3B", color: "#fff", fontSize: 20, cursor: "pointer" }
            },
            "\u{1F5D1}"
          ))
        )
      );
    })(),
    showAddSheet && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: closeAddSheet,
        style: {
          position: "fixed",
          inset: 0,
          background: "rgba(20,26,38,0.45)",
          display: "flex",
          alignItems: "flex-end",
          zIndex: 20
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          className: "add-sheet",
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 460,
            margin: "0 auto",
            background: "#fff",
            borderRadius: "20px 20px 0 0",
            maxHeight: "85vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden"
          }
        },
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "18px 18px 8px", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          { className: "x-btn",
            type: "button",
            onClick: closeAddSheet,
            "aria-label": "close",
            style: {
              position: "absolute",
              top: 10,
              [isRtl ? "right" : "left"]: 14,
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "none",
              background: "#F3F5F9",
              color: "#8A93A6",
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 0
            }
          },
          "\u2715"
        ), /* @__PURE__ */ React.createElement("div", { style: { width: 40, height: 4, background: "#E4E7ED", borderRadius: 2, margin: "0 auto 16px" } }), /* @__PURE__ */ React.createElement("div", { style: { background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, borderRadius: 18, padding: 8, marginTop: 12, marginBottom: 8, color: "#fff" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 16, background: "rgba(255,255,255,0.12)", borderRadius: 12, padding: 4 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            "aria-pressed": addTab === "expense",
            onClick: () => setAddTab("expense"),
            style: {
              flex: 1,
              padding: "11px",
              borderRadius: 13,
              border: "none",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 15,
              transition: "background 0.2s ease, color 0.2s ease",
              background: addTab === "expense" ? "#C9372C" : "transparent",
              color: addTab === "expense" ? "#fff" : "#8A93A6",
              boxShadow: addTab === "expense" ? "0 3px 8px #C9372C55" : "none"
            }
          },
          "\u2191  ", t.expense
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            "aria-pressed": addTab === "income",
            onClick: () => setAddTab("income"),
            style: {
              flex: 1,
              padding: "11px",
              borderRadius: 13,
              border: "none",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 15,
              transition: "background 0.2s ease, color 0.2s ease",
              background: addTab === "income" ? "#2E9E62" : "transparent",
              color: addTab === "income" ? "#fff" : "#8A93A6",
              boxShadow: addTab === "income" ? "0 3px 8px #2E9E6255" : "none"
            }
          },
          "\u2193  ", t.income
        )), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8, marginTop: 6 } }, React.createElement("div", { style: { fontSize: 12, fontWeight: 800, opacity: 0.75 } }, currency), /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "number",
            inputMode: "decimal",
            placeholder: t.amountPlaceholder,
            value: amount,
            onChange: (e) => {
              setAmount(e.target.value);
              setAmountError(false);
            },
            onKeyDown: (e) => {
              if (e.key === "Enter") addEntry();
            },
            className: "amount-num",
            autoFocus: true,
            style: { flex: 1, minWidth: 0, width: "100%", boxSizing: "border-box", textAlign: "center", fontSize: 28, fontWeight: 800, fontFamily: "inherit", color: theme.gaugeDark, background: "transparent", padding: 0, borderRadius: 10, outline: "none", border: amountError ? "1px solid #FF6B6B" : "1px solid transparent" }
          }
        ), /* @__PURE__ */ React.createElement("label", { style: { position: "relative", display: "inline-flex", flexShrink: 0, alignItems: "center", gap: 6, padding: "5px 10px", borderRadius: 20, background: "rgba(255,255,255,0.12)", fontSize: 13, fontWeight: 700 } }, "\u{1F4C5} " + (date === todayStr() ? isRtl ? "اليوم" : "Today" : date), React.createElement("input", { type: "date", value: date, "aria-label": isRtl ? "التاريخ" : "Date", onChange: (e) => e.target.value && setDate(e.target.value), onClick: (e) => { try { e.target.showPicker(); } catch (err) {} }, style: { position: "absolute", inset: 0, width: "100%", opacity: 0 } }))), amountError && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#E64A3B", marginBottom: 8 } }, t.amountErr)), /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "text",
            placeholder: t.notePlaceholder,
            value: note,
            onChange: (e) => setNote(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") addEntry();
            },
            style: {
              width: "100%",
              padding: "9px 12px",
              borderRadius: 10,
              border: "1px solid #E4E7ED",
              fontSize: 14,
              margin: "0 0 4px",
              boxSizing: "border-box"
            }
          }
        )),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "6px 18px" } }, addTab === "expense" && /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: 8,
              margin: "10px 0",
              borderRadius: 14,
              outline: categoryError ? "1.5px solid #E64A3B" : "none",
              outlineOffset: 4
            }
          },
          visibleCategories.map((c) => /* @__PURE__ */ React.createElement(
            "button",
            {
              type: "button",
              key: c.id,
              onClick: () => {
                setCategory(c.id);
                setCategoryError(false);
              },
              style: {
                minHeight: 64,
                padding: "8px 6px",
                borderRadius: 14,
                boxSizing: "border-box",
                border: category === c.id ? `2px solid ${theme.accent}` : "2px solid transparent",
                background: category === c.id ? `${theme.accent}14` : "#F3F5F9",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                textAlign: "center",
                lineHeight: 1.25,
                minWidth: 0
              }
            },
            /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c, size: 20, color: c.color }),
            /* @__PURE__ */ React.createElement("span", { style: { maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, catLabel(c))
          ))
        ), addTab === "expense" && categoryError && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#E64A3B", marginBottom: 8 } }, t.categoryErr)),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", display: "flex", alignItems: "center", gap: 6, padding: "10px 12px 14px", background: theme.to } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "btn-raised",
            onClick: addEntry,
            disabled: saving,
            style: {
              "--edge": addTab === "expense" ? theme.nav : "#1F7440",
              order: 1,
              width: "100%",
              padding: "13px",
              borderRadius: 12,
              border: "none",
              backgroundColor: addTab === "expense" ? theme.accent : "#2E9E5B",
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              opacity: saving ? 0.7 : 1
            }
          },
          "\u2713  ", saving ? t.saving : editingId ? t.saveChanges : addTab === "expense" ? t.addExpense : t.addIncome
        ), addTab === "expense" && React.createElement("div", { style: { display: "flex", gap: 4, flexShrink: 0, order: isRtl ? 0 : 2 } }, [
          ["M4 4h7v7H4zM4 13h7v7H4zM13 4h7v7h-7zM16.5 13v7M13 16.5h7", "#2E9E62", t.newCategory, () => setShowNewCategoryForm(true)],
          ["M4 20l1-4L16 5l3 3L8 19zM14 7l3 3", "#C9372C", t.manageCategories, () => setShowCategoryManager(true)],
          ["M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 7h7M8.5 12h.1M12 12h.1M15.5 12h.1M8.5 16.5h.1M12 16.5h.1M15.5 16.5h.1", "#E8701A", t.calculator, () => setShowCalculator(true)]
        ].map(([d, color, label, onClick]) => React.createElement("button", { type: "button", key: label, onClick, style: { width: 64, height: 54, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, padding: 0, border: "1px solid rgba(255,255,255,0.14)", borderRadius: 14, background: "rgba(255,255,255,0.08)", color: "#fff", fontFamily: "inherit", fontSize: 10, fontWeight: 700, cursor: "pointer" } },
          React.createElement("svg", { width: 23, height: 23, viewBox: "0 0 24 24", fill: "none", stroke: theme.gaugeDark, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, React.createElement("path", { d })),
          label))))
      )
    ),
    showNewCategoryForm && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: closeNewCategoryForm,
        style: {
          position: "fixed",
          zIndex: 45,
          background: "rgba(20,26,38,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          boxSizing: "border-box",
          left: 0,
          right: 0,
          ...newCatViewport ? { top: newCatViewport.top, height: newCatViewport.height } : { top: 0, bottom: 0 }
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 340,
            maxHeight: "100%",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            background: "#fff",
            borderRadius: 18,
            boxShadow: "0 12px 32px rgba(0,0,0,0.25)"
          }
        },
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "18px 18px 12px", borderBottom: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          { className: "x-btn",
            onClick: closeNewCategoryForm,
            "aria-label": "close",
            style: {
              position: "absolute",
              top: 10,
              [isRtl ? "right" : "left"]: 10,
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "none",
              background: "#F3F5F9",
              color: "#8A93A6",
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }
          },
          "\u2715"
        ), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#3A3F4B", marginTop: 4, marginBottom: 12, paddingInlineStart: 36 } }, t.newCategory), /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "text",
            value: newCatName,
            onChange: (e) => setNewCatName(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") addCustomCategory();
              if (e.key === "Escape") closeNewCategoryForm();
            },
            placeholder: t.newCategoryName,
            autoFocus: true,
            style: {
              width: "100%",
              padding: "10px 12px",
              borderRadius: 10,
              border: "1px solid #E4E7ED",
              fontSize: 14,
              boxSizing: "border-box"
            }
          }
        )),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "14px 18px 4px" } }, /* @__PURE__ */ React.createElement(IconPickerGrid, { value: newCatIcon, onChange: setNewCatIcon, accent: theme.accent, moreLabel: t.moreIcons })),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", display: "flex", gap: 8, padding: "10px 18px 18px", borderTop: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: closeNewCategoryForm,
            style: { flex: 1, padding: "11px", borderRadius: 10, border: "1px solid #E4E7ED", background: "#fff", color: "#8A93A6", fontWeight: 700, fontSize: 13, cursor: "pointer" }
          },
          t.cancel
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: addCustomCategory,
            style: { flex: 1, padding: "11px", borderRadius: 10, border: "none", background: theme.accent, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", opacity: newCatName.trim() ? 1 : 0.55 }
          },
          t.newCategorySave
        ))
      )
    ),
    showCategoryManager && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => {
          setShowCategoryManager(false);
          setEditingCategoryId(null);
          setConfirmDeleteCategoryId(null);
        },
        style: { position: "fixed", inset: 0, zIndex: 45, background: "rgba(20,26,38,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 340,
            maxHeight: "80vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            background: "#fff",
            borderRadius: 18,
            boxShadow: "0 12px 32px rgba(0,0,0,0.25)"
          }
        },
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "18px 18px 12px", borderBottom: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          { className: "x-btn",
            onClick: () => {
              setShowCategoryManager(false);
              setEditingCategoryId(null);
              setConfirmDeleteCategoryId(null);
            },
            "aria-label": "close",
            style: {
              position: "absolute",
              top: 10,
              [isRtl ? "right" : "left"]: 10,
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "none",
              background: "#F3F5F9",
              color: "#8A93A6",
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }
          },
          "\u2715"
        ), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 17, fontWeight: 800, color: "#1F2233", textAlign: "center", padding: "0 34px" } }, t.manageCategories), React.createElement("div", { style: { fontSize: 11, color: "#8A90A0", textAlign: "center", marginTop: 4 } }, isRtl ? "اضغط مطولًا على ≡ واسحب للترتيب" : "Press and hold ≡, then drag to reorder")),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "14px 18px 18px" } }, React.createElement(SortableCategories, { items: visibleCategories, onReorder: persistCategoryOrder, handleLabel: isRtl ? "اسحب للترتيب" : "Drag to reorder", renderRow: (c, handle) => {
          if (confirmDeleteCategoryId === c.id) return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#5A6072", marginBottom: 8 } }, t.deleteCategoryConfirm), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => deleteCategory(c.id),
            style: { flex: 1, padding: "7px", borderRadius: 8, border: "none", background: "#E64A3B", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer" }
          },
          t.deleteCategory
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setConfirmDeleteCategoryId(null),
            style: { flex: 1, padding: "7px", borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", color: "#8A93A6", fontSize: 12, cursor: "pointer" }
          },
          t.cancel
        )));
          const icon = (d, color) => React.createElement("svg", { width: 17, height: 17, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true }, React.createElement("path", { d }));
          const action = (background) => ({ width: 34, height: 34, borderRadius: 11, border: "none", background, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 });
          return React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } },
            handle,
            React.createElement("span", { style: { width: 36, height: 36, borderRadius: 12, background: c.color + "1F", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 } }, React.createElement(CatIconOrEmoji, { c, size: 18, color: c.color })),
            React.createElement("span", { style: { flex: 1, minWidth: 0, fontSize: 14, fontWeight: 800, color: "#1F2233" } }, catLabel(c)),
            React.createElement("button", { onClick: () => { setEditingCategoryId(c.id); setCategoryNameDraft(catLabel(c)); setCategoryIconDraft(c.icon); }, "aria-label": "edit", style: action("#F3F4F8") }, icon("M4 20l1-4L16 5l3 3L8 19zM14 7l3 3", "#2E3350")),
            React.createElement("button", { onClick: () => setConfirmDeleteCategoryId(c.id), "aria-label": "delete", style: action("#FDECEC") }, icon("M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", "#C9372C")));
        } }))
      )
    ),
    editingCategory && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => setEditingCategoryId(null),
        style: {
          position: "fixed",
          zIndex: 50,
          background: "rgba(20,26,38,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
          boxSizing: "border-box",
          left: 0,
          right: 0,
          ...editCatViewport ? { top: editCatViewport.top, height: editCatViewport.height } : { top: 0, bottom: 0 }
        }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 340,
            maxHeight: "100%",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            background: "#fff",
            borderRadius: 18,
            boxShadow: "0 12px 32px rgba(0,0,0,0.25)"
          }
        },
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "18px 18px 12px", borderBottom: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          { className: "x-btn",
            onClick: () => setEditingCategoryId(null),
            "aria-label": "close",
            style: {
              position: "absolute",
              top: 10,
              [isRtl ? "right" : "left"]: 10,
              width: 28,
              height: 28,
              borderRadius: "50%",
              border: "none",
              background: "#F3F5F9",
              color: "#8A93A6",
              fontSize: 15,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center"
            }
          },
          "\u2715"
        ), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#3A3F4B", marginTop: 4, marginBottom: 12, paddingInlineStart: 36 } }, t.editCategory), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 10 } }, /* @__PURE__ */ React.createElement("div", { style: {
          width: 40,
          height: 40,
          borderRadius: "50%",
          flexShrink: 0,
          background: `${editingCategory.color}22`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c: { icon: categoryIconDraft || editingCategory.icon }, size: 20, color: editingCategory.color })), /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "text",
            value: categoryNameDraft,
            onChange: (e) => setCategoryNameDraft(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter") saveCategoryEdit(editingCategory.id, categoryNameDraft, categoryIconDraft);
              if (e.key === "Escape") setEditingCategoryId(null);
            },
            placeholder: t.newCategoryName,
            autoFocus: true,
            style: { flex: 1, minWidth: 0, padding: "10px 12px", borderRadius: 10, border: "1px solid #E4E7ED", fontSize: 14, boxSizing: "border-box" }
          }
        ))),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "14px 18px 4px" } }, /* @__PURE__ */ React.createElement(
          IconPickerGrid,
          {
            value: categoryIconDraft,
            onChange: setCategoryIconDraft,
            accent: theme.accent,
            moreLabel: t.moreIcons,
            extra: editingCategory.icon
          }
        )),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", display: "flex", gap: 8, padding: "10px 18px 18px", borderTop: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: () => setEditingCategoryId(null),
            style: { flex: 1, padding: "11px", borderRadius: 10, border: "1px solid #E4E7ED", background: "#fff", color: "#8A93A6", fontWeight: 700, fontSize: 13, cursor: "pointer" }
          },
          t.cancel
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            onClick: () => saveCategoryEdit(editingCategory.id, categoryNameDraft, categoryIconDraft),
            style: { flex: 1, padding: "11px", borderRadius: 10, border: "none", background: theme.accent, color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", opacity: categoryNameDraft.trim() ? 1 : 0.55 }
          },
          t.save
        ))
      )
    ),
    showCalculator && React.createElement("div", { onClick: () => setShowCalculator(false), style: { position: "fixed", inset: 0, zIndex: 45, background: "rgba(20,26,38,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 } },
      React.createElement("div", { onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 320, maxHeight: "92vh", overflowY: "auto", background: "#fff", borderRadius: 22, padding: 14 } },
        React.createElement("div", { style: { display: "flex", direction: "ltr", flexDirection: isRtl ? "row-reverse" : "row", alignItems: "center" } },
          React.createElement("button", { className: "x-btn", onClick: () => setShowCalculator(false), "aria-label": isRtl ? "إغلاق" : "Close", style: { width: 34, height: 34, borderRadius: 12, border: "none", background: "#F3F5F9", fontSize: 16, fontWeight: 700, padding: 0 } }, "\u2715"),
          React.createElement("div", { style: { flex: 1, textAlign: "center", fontWeight: 800 } }, t.calculator),
          React.createElement("div", { style: { width: 34 } })),
        React.createElement(window.MasroufatCalc, { ar: isRtl, theme, onUse: (v) => { setAmount(String(v)); setShowCalculator(false); } })))
  );
}
const ICON_DATA = {
 "ic01": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjM2LjUyLDE4Ny4wOWwtMTQzLTk3Ljg3YTM2LDM2LDAsMSwwLTE0LjM4LDE3LjI3bDIxLjM5LDIxLjY5TDc5LjE1LDE0OS41NGwwLDBhMzUuOTEsMzUuOTEsMCwxLDAsMTQuMzgsMTcuMjdsMjYuOTEtMTguNDFMMTcwLDE5OC42NGEzMi4yNiwzMi4yNiwwLDAsMCwyMi43LDkuMzcsMzEuNTIsMzEuNTIsMCwwLDAsNC4xMS0uMjdsLjI4LDAsMzYuMjctNi4xMWE4LDgsMCwwLDAsMy4xOS0xNC41Wm0tMTYyLjM4LTk3QTIwLDIwLDAsMSwxLDgwLDc2LDIwLDIwLDAsMCwxLDc0LjE0LDkwLjEzWm0wLDEwNEEyMCwyMCwwLDEsMSw4MCwxODAsMjAsMjAsMCwwLDEsNzQuMTQsMTk0LjE1Wm02MS0xMDEuNUwxNjkuOTQsNTcuNGEzMi4xOSwzMi4xOSwwLDAsMSwyNi44NC05LjE0bC4yOCwwLDM2LDYuMDdhOC4yMSw4LjIxLDAsMCwxLDYuMDksNC40Miw4LDgsMCwwLDEtMi42NywxMC4xMmwtNjkuOTMsNDcuODVhNCw0LDAsMCwxLTQuNTEsMGwtMjYuMzEtMThBNCw0LDAsMCwxLDEzNS4xOCw5Mi42NVoiPjwvcGF0aD48L3N2Zz4=",
 "ic02": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTM0LjE2LDI0LjFhNCw0LDAsMCwwLTMuNTYsMS44MUMxMjAuMyw0MS40OCwxMjAsNTUuNzksMTIwLDU2YTgsOCwwLDAsMCw5LjY4LDcuNzlBOC4yNCw4LjI0LDAsMCwwLDEzNiw1NS42OCw4LDgsMCwwLDEsMTQ0LjgsNDhhOC4xNCw4LjE0LDAsMCwxLDcuMiw4LjIzLDI0LDI0LDAsMCwxLTQ4LS4yN2MwLS42My4wOS0xMC43OCw1LjQ0LTI0YTQsNCwwLDAsMC00LjU5LTUuMzlBMTA0LjE2LDEwNC4xNiwwLDAsMCwyNC4wNywxMzEuNjZDMjYsMTg2LjcyLDcxLjIzLDIzMSwxMjYuMzIsMjMxLjlhMTA0LDEwNCwwLDAsMCw3Ljg0LTIwNy44Wk04MCwxMjcuOTFhMTIsMTIsMCwxLDEsMTIsMTJBMTIsMTIsMCwwLDEsODAsMTI3LjkxWm04MC4yNyw1NC43N2E2MSw2MSwwLDAsMS02NC41NCwwLDgsOCwwLDAsMSw4LjU0LTEzLjU0LDQ1LDQ1LDAsMCwwLDQ3LjQ2LDAsOCw4LDAsMCwxLDguNTQsMTMuNTRaTTE2NCwxMzkuOTFhMTIsMTIsMCwxLDEsMTItMTJBMTIsMTIsMCwwLDEsMTY0LDEzOS45MVoiPjwvcGF0aD48L3N2Zz4=",
 "ic03": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjI0LDQ4SDMyQTE2LDE2LDAsMCwwLDE2LDY0VjE5MmExNiwxNiwwLDAsMCwxNiwxNkgyMjRhMTYsMTYsMCwwLDAsMTYtMTZWNjRBMTYsMTYsMCwwLDAsMjI0LDQ4Wk0xMzYsMTc2SDEyMGE4LDgsMCwwLDEsMC0xNmgxNmE4LDgsMCwwLDEsMCwxNlptNjQsMEgxNjhhOCw4LDAsMCwxLDAtMTZoMzJhOCw4LDAsMCwxLDAsMTZaTTMyLDg4VjY0SDIyNFY4OFoiPjwvcGF0aD48L3N2Zz4=",
 "ic04": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTIwLDU2djQ4YTE2LDE2LDAsMCwxLTE2LDE2SDU2YTE2LDE2LDAsMCwxLTE2LTE2VjU2QTE2LDE2LDAsMCwxLDU2LDQwaDQ4QTE2LDE2LDAsMCwxLDEyMCw1NlptODAtMTZIMTUyYTE2LDE2LDAsMCwwLTE2LDE2djQ4YTE2LDE2LDAsMCwwLDE2LDE2aDQ4YTE2LDE2LDAsMCwwLDE2LTE2VjU2QTE2LDE2LDAsMCwwLDIwMCw0MFptLTk2LDk2SDU2YTE2LDE2LDAsMCwwLTE2LDE2djQ4YTE2LDE2LDAsMCwwLDE2LDE2aDQ4YTE2LDE2LDAsMCwwLDE2LTE2VjE1MkExNiwxNiwwLDAsMCwxMDQsMTM2Wm05NiwwSDE1MmExNiwxNiwwLDAsMC0xNiwxNnY0OGExNiwxNiwwLDAsMCwxNiwxNmg0OGExNiwxNiwwLDAsMCwxNi0xNlYxNTJBMTYsMTYsMCwwLDAsMjAwLDEzNloiPjwvcGF0aD48L3N2Zz4=",
 "ic05": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzUuNTgsOTguMDZhMTYsMTYsMCwwLDEtMy4yMy0xMy40NEMzOS43OCw0OS41LDgwLDI0LDEyOCwyNHM4OC4yMiwyNS41LDk1LjY1LDYwLjYyQTE2LDE2LDAsMCwxLDIwNy45MywxMDRINDguMDdBMTYsMTYsMCwwLDEsMzUuNTgsOTguMDZabTE5My42OCw1NC40Mi00MS4xMywxNUwxNTEsMTUyLjU3YTgsOCwwLDAsMC01Ljk0LDBsLTM3LDE0LjgxTDcxLDE1Mi41N2E4LDgsMCwwLDAtNS43LS4wOWwtNDQsMTZhOCw4LDAsMCwwLDUuNDcsMTVMNDAsMTc4LjY5VjE4NGE0MCw0MCwwLDAsMCw0MCw0MGg5NmE0MCw0MCwwLDAsMCw0MC00MHYtOS42N2wxOC43My02LjgxYTgsOCwwLDEsMC01LjQ3LTE1Wk0yNCwxMzZIMjMyYTgsOCwwLDAsMCwwLTE2SDI0YTgsOCwwLDAsMCwwLDE2WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic06": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ4LDgwdjI0YTgsOCwwLDAsMS0xNiwwVjgwYTgsOCwwLDAsMSwxNiwwWk0xNiw3MmE4LDgsMCwwLDAtOCw4djI0YTgsOCwwLDAsMCwxNiwwVjgwQTgsOCwwLDAsMCwxNiw3MlptMjAwLThWMjA4YTE2LDE2LDAsMCwxLTE2LDE2SDE4NGExNiwxNiwwLDAsMS0xNi0xNnYtOEg4OHY4YTE2LDE2LDAsMCwxLTE2LDE2SDU2YTE2LDE2LDAsMCwxLTE2LTE2VjY0QTMyLDMyLDAsMCwxLDcyLDMySDE4NEEzMiwzMiwwLDAsMSwyMTYsNjRaTTEwNCwxNDhhMTIsMTIsMCwxLDAtMTIsMTJBMTIsMTIsMCwwLDAsMTA0LDE0OFptNzIsMGExMiwxMiwwLDEsMC0xMiwxMkExMiwxMiwwLDAsMCwxNzYsMTQ4Wm0yNC03Nkg1NnY0MEgyMDBaIj48L3BhdGg+PC9zdmc+",
 "ic07": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzdBNTVEMSIgc3R5bGU9ImNvbG9yOiM3QTU1RDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMxLjY1LDE5NC41NSwxOTguNDYsMzYuNzVhMTYsMTYsMCwwLDAtMTktMTIuMzlMMTMyLjY1LDM0LjQyYTE2LjA4LDE2LjA4LDAsMCwwLTEyLjMsMTlsMzMuMTksMTU3LjhBMTYsMTYsMCwwLDAsMTY5LjE2LDIyNGExNi4yNSwxNi4yNSwwLDAsMCwzLjM4LS4zNmw0Ni44MS0xMC4wNkExNi4wOSwxNi4wOSwwLDAsMCwyMzEuNjUsMTk0LjU1Wk0xMzYsNTAuMTVjMC0uMDYsMC0uMDksMC0uMDlsNDYuOC0xMCwzLjMzLDE1Ljg3TDEzOS4zMyw2NlptMTAsNDcuMzgtMy4zNS0xNS45LDQ2LjgyLTEwLjA2LDMuMzQsMTUuOVptNzAsMTAwLjQxLTQ2LjgsMTAtMy4zMy0xNS44N0wyMTIuNjcsMTgyLDIxNiwxOTcuODVDMjE2LDE5Ny45MSwyMTYsMTk3Ljk0LDIxNiwxOTcuOTRaTTEwNCwzMkg1NkExNiwxNiwwLDAsMCw0MCw0OFYyMDhhMTYsMTYsMCwwLDAsMTYsMTZoNDhhMTYsMTYsMCwwLDAsMTYtMTZWNDhBMTYsMTYsMCwwLDAsMTA0LDMyWk01Niw0OGg0OFY2NEg1NlptNDgsMTYwSDU2VjE5Mmg0OHYxNloiPjwvcGF0aD48L3N2Zz4=",
 "ic08": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzhBNUEzQiIgc3R5bGU9ImNvbG9yOiM4QTVBM0IiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMxLjY1LDE5NC41NSwxOTguNDYsMzYuNzVhMTYsMTYsMCwwLDAtMTktMTIuMzlMMTMyLjY1LDM0LjQyYTE2LjA4LDE2LjA4LDAsMCwwLTEyLjMsMTlsMzMuMTksMTU3LjhBMTYsMTYsMCwwLDAsMTY5LjE2LDIyNGExNi4yNSwxNi4yNSwwLDAsMCwzLjM4LS4zNmw0Ni44MS0xMC4wNkExNi4wOSwxNi4wOSwwLDAsMCwyMzEuNjUsMTk0LjU1Wk0xMzYsNTAuMTVjMC0uMDYsMC0uMDksMC0uMDlsNDYuOC0xMCwzLjMzLDE1Ljg3TDEzOS4zMyw2NlptMTAsNDcuMzgtMy4zNS0xNS45LDQ2LjgyLTEwLjA2LDMuMzQsMTUuOVptNzAsMTAwLjQxLTQ2LjgsMTAtMy4zMy0xNS44N0wyMTIuNjcsMTgyLDIxNiwxOTcuODVDMjE2LDE5Ny45MSwyMTYsMTk3Ljk0LDIxNiwxOTcuOTRaTTEwNCwzMkg1NkExNiwxNiwwLDAsMCw0MCw0OFYyMDhhMTYsMTYsMCwwLDAsMTYsMTZoNDhhMTYsMTYsMCwwLDAsMTYtMTZWNDhBMTYsMTYsMCwwLDAsMTA0LDMyWk01Niw0OGg0OFY2NEg1NlptNDgsMTYwSDU2VjE5Mmg0OHYxNloiPjwvcGF0aD48L3N2Zz4=",
 "ic09": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDMyVjE5MmE4LDgsMCwwLDEtOCw4SDcyYTE2LDE2LDAsMCwwLTE2LDE2SDE5MmE4LDgsMCwwLDEsMCwxNkg0OGE4LDgsMCwwLDEtOC04VjU2QTMyLDMyLDAsMCwxLDcyLDI0SDIwOEE4LDgsMCwwLDEsMjE2LDMyWiI+PC9wYXRoPjwvc3ZnPg==",
 "ic10": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTM2LDUyYTI4LDI4LDAsMSwxLDI4LDI4QTI4LDI4LDAsMCwxLDEzNiw1MlpNMjQwLDE3NmE0MCw0MCwwLDEsMS00MC00MEE0MCw0MCwwLDAsMSwyNDAsMTc2Wm0tMTYsMGEyNCwyNCwwLDEsMC0yNCwyNEEyNCwyNCwwLDAsMCwyMjQsMTc2Wm0tMjQtNjRhOCw4LDAsMCwwLTgtOEgxNTUuMzFMMTI1LjY2LDc0LjM0YTgsOCwwLDAsMC0xMS4zMiwwbC0zMiwzMmE4LDgsMCwwLDAsMCwxMS4zMkwxMjAsMTU1LjMxVjIwMGE4LDgsMCwwLDAsMTYsMFYxNTJhOCw4LDAsMCwwLTIuMzQtNS42Nkw5OS4zMSwxMTIsMTIwLDkxLjMxbDI2LjM0LDI2LjM1QTgsOCwwLDAsMCwxNTIsMTIwaDQwQTgsOCwwLDAsMCwyMDAsMTEyWk05NiwxNzZhNDAsNDAsMCwxLDEtNDAtNDBBNDAsNDAsMCwwLDEsOTYsMTc2Wm0tMTYsMGEyNCwyNCwwLDEsMC0yNCwyNEEyNCwyNCwwLDAsMCw4MCwxNzZaIj48L3BhdGg+PC9zdmc+",
 "ic11": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ4LDEzNmE4LDgsMCwwLDAtOCw4djE2SDE5NS4zMUwxNzcsMTQxLjY2bDUwLjM0LTUwLjM1YTE2LDE2LDAsMCwwLDAtMjIuNjJMMTg5LjY2LDMxaDBMMTcxLjMxLDEyLjY5YTE2LDE2LDAsMCwwLTIyLjYzLDBMMi45MiwxNTguOTRBMTAsMTAsMCwwLDAsMTAsMTc2SDQ5LjM3bDM1LjMyLDM1LjMxYTE2LDE2LDAsMCwwLDIyLjYyLDBMMTY1LjY2LDE1MywxODQsMTcxLjMxQTE1Ljg2LDE1Ljg2LDAsMCwwLDE5NS4zMSwxNzZIMjQwdjE2YTgsOCwwLDAsMCwxNiwwVjE0NEE4LDgsMCwwLDAsMjQ4LDEzNlpNMTYwLDI0bDEyLjY5LDEyLjY5TDQ5LjM3LDE2MEgyNC40NloiPjwvcGF0aD48L3N2Zz4=",
 "ic12": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjIyLjgzLDMzLjU0YTE2LDE2LDAsMCwwLTE4LjE0LDMuMTVjLS4xNC4xNC0uMjYuMjctLjM4LjQxTDE4Ny4wNSw1N0ExMTEuMjgsMTExLjI4LDAsMCwwLDY5LDU3TDUxLjY5LDM3LjFjLS4xMi0uMTQtLjI0LS4yNy0uMzgtLjQxYTE2LDE2LDAsMCwwLTE4LjE0LTMuMTVBMTYuNCwxNi40LDAsMCwwLDI0LDQ4LjQ2VjEzNmMwLDQ5LDQwLjA2LDg5LjYzLDkxLjU2LDk1LjMyYTQsNCwwLDAsMCw0LjQ0LTR2LTMybC0xMy40Mi0xMy40M2E4LjIyLDguMjIsMCwwLDEtLjQxLTExLjM3LDgsOCwwLDAsMSwxMS40OS0uMThMMTI4LDE4MC42OGwxMC4zNC0xMC4zNWE4LDgsMCwwLDEsMTEuNDkuMTgsOC4yMiw4LjIyLDAsMCwxLS40MSwxMS4zN0wxMzYsMTk1LjMxdjMyYTQsNCwwLDAsMCw0LjQ0LDRDMTkxLjk0LDIyNS42MiwyMzIsMTg1LDIzMiwxMzZWNDguNDZBMTYuNCwxNi40LDAsMCwwLDIyMi44MywzMy41NFpNODQsMTUyYTEyLDEyLDAsMSwxLDEyLTEyQTEyLDEyLDAsMCwxLDg0LDE1MlptMjAtNjRhOCw4LDAsMSwxLTE2LDBWNjlhOCw4LDAsMCwxLDE2LDBabTMyLDBhOCw4LDAsMSwxLTE2LDBWNjRhOCw4LDAsMCwxLDE2LDBabTE2LDBWNjlhOCw4LDAsMCwxLDE2LDBWODhhOCw4LDAsMSwxLTE2LDBabTIwLDY0YTEyLDEyLDAsMSwxLDEyLTEyQTEyLDEyLDAsMCwxLDE3MiwxNTJaIj48L3BhdGg+PC9zdmc+",
 "ic13": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEwMmMwLDcwLTEwMy43OSwxMjYuNjYtMTA4LjIxLDEyOWE4LDgsMCwwLDEtNy41OCwwYy0zLjM1LTEuOC02My41NS0zNC42OS05Mi42OC04MC44OUE0LDQsMCwwLDEsMzQuOTIsMTQ0SDcyYTgsOCwwLDAsMCw2LjY2LTMuNTZsOS4zNC0xNCwyNS4zNCwzOGE4LDgsMCwwLDAsOS4xNiwzLjE2LDguMjMsOC4yMywwLDAsMCw0LjI4LTMuMzRMMTQwLjI4LDE0NEgxNjBhOCw4LDAsMCwwLDgtOC41Myw4LjE4LDguMTgsMCwwLDAtOC4yNS03LjQ3SDEzNmE4LDgsMCwwLDAtNi42NiwzLjU2bC05LjM0LDE0LTI1LjM0LTM4YTgsOCwwLDAsMC05LjE3LTMuMTYsOC4yNSw4LjI1LDAsMCwwLTQuMjcsMy4zNEw2Ny43MiwxMjhIMjMuNTNhNCw0LDAsMCwxLTMuODMtMi44MUE3Ni45Myw3Ni45MywwLDAsMSwxNiwxMDIsNjIuMDcsNjIuMDcsMCwwLDEsNzgsNDBjMjAuNjUsMCwzOC43Myw4Ljg4LDUwLDIzLjg5QzEzOS4yNyw0OC44OCwxNTcuMzUsNDAsMTc4LDQwQTYyLjA3LDYyLjA3LDAsMCwxLDI0MCwxMDJaIj48L3BhdGg+PC9zdmc+",
 "ic14": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjA4LDg4SDEzNlY3OWEzMi4wNiwzMi4wNiwwLDAsMCwyNC0zMWMwLTI4LTI2LjQ0LTQ1LjkxLTI3LjU2LTQ2LjY2YTgsOCwwLDAsMC04Ljg4LDBDMTIyLjQ0LDIuMDksOTYsMjAsOTYsNDhhMzIuMDYsMzIuMDYsMCwwLDAsMjQsMzF2OUg0OGEyNCwyNCwwLDAsMC0yNCwyNHYyMy4zM2E0MC44NCw0MC44NCwwLDAsMCw4LDI0LjI0VjIwMGEyNCwyNCwwLDAsMCwyNCwyNEgyMDBhMjQsMjQsMCwwLDAsMjQtMjRWMTU5LjU3YTQwLjg0LDQwLjg0LDAsMCwwLDgtMjQuMjRWMTEyQTI0LDI0LDAsMCwwLDIwOCw4OFpNMTEyLDQ4YzAtMTMuNTcsMTAtMjQuNDYsMTYtMjkuNzksNiw1LjMzLDE2LDE2LjIyLDE2LDI5Ljc5YTE2LDE2LDAsMCwxLTMyLDBabTEwNCw4Ny4zM2MwLDEzLjI1LTEwLjQ2LDI0LjMxLTIzLjMyLDI0LjY2QTI0LDI0LDAsMCwxLDE2OCwxMzZhOCw4LDAsMCwwLTE2LDAsMjQsMjQsMCwwLDEtNDgsMCw4LDgsMCwwLDAtMTYsMCwyNCwyNCwwLDAsMS0yNC42OCwyNEM1MC40NiwxNTkuNjQsNDAsMTQ4LjU4LDQwLDEzNS4zM1YxMTJhOCw4LDAsMCwxLDgtOEgyMDhhOCw4LDAsMCwxLDgsOFoiPjwvcGF0aD48L3N2Zz4=",
 "ic15": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDEyMGE0MSw0MSwwLDAsMC02LjYuNTVsLTUuODItMTUuMTRBNTUuNjQsNTUuNjQsMCwwLDEsMjE2LDEwNGE4LDgsMCwwLDAsMC0xNkgxOTYuODhMMTgzLjQ3LDUzLjEzQTgsOCwwLDAsMCwxNzYsNDhIMTQ0YTgsOCwwLDAsMCwwLDE2aDI2LjUxbDkuMjMsMjRIMTUyYy0xOC41LDAtMzMuNSw0LjMxLTQzLjM3LDEyLjQ2YTE2LDE2LDAsMCwxLTE2Ljc2LDIuMDdjLTEwLjU4LTQuODEtNzMuMjktMzAuMTItNzMuOC0zMC4yNmE4LDgsMCwwLDAtNSwxNS4xOVM2OC41NywxMDkuNCw3OS42LDEyMC40QTU1LjY3LDU1LjY3LDAsMCwxLDk1LjQzLDE1Mkg3OS4yYTQwLDQwLDAsMSwwLDAsMTZoNTIuMTJhMzEuOTEsMzEuOTEsMCwwLDAsMzAuNzQtMjMuMSw1Niw1NiwwLDAsMSwyNi41OS0zMy43Mmw1LjgyLDE1LjEzQTQwLDQwLDAsMSwwLDIxNiwxMjBaTTQwLDE2OEg2Mi42MmEyNCwyNCwwLDEsMSwwLTE2SDQwYTgsOCwwLDAsMCwwLDE2Wm0xNzYsMTZhMjQsMjQsMCwwLDEtMTUuNTgtNDIuMjNsOC4xMSwyMS4xYTgsOCwwLDEsMCwxNC45NC01Ljc0TDIxNS4zNSwxMzZsLjY1LDBhMjQsMjQsMCwwLDEsMCw0OFoiPjwvcGF0aD48L3N2Zz4=",
 "ic16": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ3LjU5LDYxLjIyLDE5NS44MywzM0E4LDgsMCwwLDAsMTkyLDMySDE2MGE4LDgsMCwwLDAtOCw4LDI0LDI0LDAsMCwxLTQ4LDAsOCw4LDAsMCwwLTgtOEg2NGE4LDgsMCwwLDAtMy44NCwxTDguNDEsNjEuMjJBMTUuNzYsMTUuNzYsMCwwLDAsMS44Miw4Mi40OGwxOS4yNywzNi44MUExNi4zNywxNi4zNywwLDAsMCwzNS42NywxMjhINTZ2ODBhMTYsMTYsMCwwLDAsMTYsMTZIMTg0YTE2LDE2LDAsMCwwLDE2LTE2VjEyOGgyMC4zNGExNi4zNywxNi4zNywwLDAsMCwxNC41OC04LjcxbDE5LjI3LTM2LjgxQTE1Ljc2LDE1Ljc2LDAsMCwwLDI0Ny41OSw2MS4yMlpNMzUuNjcsMTEyYS42Mi42MiwwLDAsMS0uNDEtLjEzTDE2LjA5LDc1LjI2LDU2LDUzLjQ4VjExMlptMTg1LjA3LS4xNGEuNTUuNTUsMCwwLDEtLjQxLjE0SDIwMFY1My40OGwzOS45MiwyMS43OFoiPjwvcGF0aD48L3N2Zz4=",
 "ic17": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDEwNEgxMDIuMDlMMjEwLDc1LjUxYTgsOCwwLDAsMCw1LjY4LTkuODRsLTguMTYtMzBhMTUuOTMsMTUuOTMsMCwwLDAtMTkuNDItMTEuMTNMMzUuODEsNjQuNzRhMTUuNzUsMTUuNzUsMCwwLDAtOS43LDcuNCwxNS41MSwxNS41MSwwLDAsMC0xLjU1LDEyTDMyLDExMS41NmMwLC4xNCwwLC4yOSwwLC40NHY4OGExNiwxNiwwLDAsMCwxNiwxNkgyMDhhMTYsMTYsMCwwLDAsMTYtMTZWMTEyQTgsOCwwLDAsMCwyMTYsMTA0Wk0xOTIuMTYsNDBsNiwyMi4wN0wxNjQuNTcsNzEsMTM2LjQ0LDU0LjcyWk03Ny41NSw3MC4yN2wyOC4xMiwxNi4yNC01OS42LDE1LjczLTYtMjIuMDhaIj48L3BhdGg+PC9zdmc+",
 "ic18": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjI5LjUyLDc0LjIxYTgsOCwwLDAsMC03LjEzLTJBNDQsNDQsMCwwLDAsMTY4LDQxLjY3YTQ0LDQ0LDAsMCwwLTgwLDAsNDQsNDQsMCwwLDAtNTQuNCwzMC41MSw4LDgsMCwwLDAtOS40LDkuNjVMNTQuNzYsMjExLjY3QTE2LDE2LDAsMCwwLDcwLjM0LDIyNEgxODUuNjZhMTYsMTYsMCwwLDAsMTUuNTgtMTIuMzNMMjMxLjc5LDgxLjgzQTgsOCwwLDAsMCwyMjkuNTIsNzQuMjFaTTcwLjM0LDIwOCw0Mi45MSw5MS40NGwzNy44NSwxMC44MUw5NC44NiwyMDhaTTEyMi4wNiw3My43Niw4Ny41Nyw4Ny41Niw0OSw3Ni41NGEyOCwyOCwwLDAsMSw0MC4xLTE3LjI4LDgsOCwwLDAsMCwxMS41Ni01LjM0LDI4LDI4LDAsMCwxLDU0LjY2LDAsOCw4LDAsMCwwLDExLjU2LDUuMzRBMjgsMjgsMCwwLDEsMjA3LDc2LjU0bC0zOC41NiwxMS0zNC40OS0xMy44QTE2LDE2LDAsMCwwLDEyMi4wNiw3My43NlpNMTg1LjY2LDIwOEgxNjEuMTRsMTQuMS0xMDUuNzUsMzcuODUtMTAuODFaIj48L3BhdGg+PC9zdmc+",
 "ic19": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjI0LDEyOEgzMmExNiwxNiwwLDAsMC0xNiwxNnYzMmExNiwxNiwwLDAsMCwxNiwxNkgyMjRhMTYsMTYsMCwwLDAsMTYtMTZWMTQ0QTE2LDE2LDAsMCwwLDIyNCwxMjhabTAsNDhIOTZWMTQ0SDIyNHYzMlpNMjAxLDYwLjA4YzgtMTQuMjMsNy40Mi0yMS43MSw2LjM2LTI0LjkxYTcuNzksNy43OSwwLDAsMC0yLjY0LTMuODYsOCw4LDAsMSwxLDYuNS0xNC42MiwyMi41NywyMi41NywwLDAsMSwxMS4zMiwxMy40NGMzLjM2LDEwLjE0LjgxLDIyLjg1LTcuNiwzNy43OS04LDE0LjIzLTcuNDIsMjEuNzItNi4zNiwyNC45MmE3Ljc5LDcuNzksMCwwLDAsMi42NCwzLjg1LDgsOCwwLDEsMS02LjUsMTQuNjIsMjIuNTMsMjIuNTMsMCwwLDEtMTEuMzItMTMuNDRDMTkwLjA3LDg3LjczLDE5Mi42Miw3NSwyMDEsNjAuMDhabS00MCwwYzgtMTQuMjMsNy40Mi0yMS43MSw2LjM2LTI0LjkxYTcuNzksNy43OSwwLDAsMC0yLjY0LTMuODYsOCw4LDAsMSwxLDYuNS0xNC42MiwyMi41NywyMi41NywwLDAsMSwxMS4zMiwxMy40NGMzLjM2LDEwLjE0LjgxLDIyLjg1LTcuNiwzNy43OS04LDE0LjIzLTcuNDIsMjEuNzItNi4zNiwyNC45MmE3Ljc5LDcuNzksMCwwLDAsMi42NCwzLjg1LDgsOCwwLDEsMS02LjUsMTQuNjIsMjIuNTMsMjIuNTMsMCwwLDEtMTEuMzItMTMuNDRDMTUwLjA3LDg3LjczLDE1Mi42Miw3NSwxNjEsNjAuMDhaIj48L3BhdGg+PC9zdmc+",
 "ic20": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ4LDEzNmE4LDgsMCwwLDAtOCw4djE2SDE5NS4zMUwxNzcsMTQxLjY2bDUwLjM0LTUwLjM1YTE2LDE2LDAsMCwwLDAtMjIuNjJMMTg5LjY2LDMxaDBMMTcxLjMxLDEyLjY5YTE2LDE2LDAsMCwwLTIyLjYzLDBMMi45MiwxNTguOTRBMTAsMTAsMCwwLDAsMTAsMTc2SDQ5LjM3bDM1LjMyLDM1LjMxYTE2LDE2LDAsMCwwLDIyLjYyLDBMMTY1LjY2LDE1MywxODQsMTcxLjMxQTE1Ljg2LDE1Ljg2LDAsMCwwLDE5NS4zMSwxNzZIMjQwdjE2YTgsOCwwLDAsMCwxNiwwVjE0NEE4LDgsMCwwLDAsMjQ4LDEzNlpNMTYwLDI0bDEyLjY5LDEyLjY5TDQ5LjM3LDE2MEgyNC40NloiPjwvcGF0aD48L3N2Zz4=",
 "ic21": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAwLDcySDE2MC4yYy0yLjkxLS4xNy01My42Mi0zLjc0LTEwMS45MS00NC4yNEExNiwxNiwwLDAsMCwzMiw0MFYyMDBhMTYsMTYsMCwwLDAsMjYuMjksMTIuMjVjMzcuNzctMzEuNjgsNzctNDAuNzYsOTMuNzEtNDMuM3YzMS43MkExNiwxNiwwLDAsMCwxNTkuMTIsMjE0bDExLDcuMzNBMTYsMTYsMCwwLDAsMTk0LjUsMjEybDExLjc3LTQ0LjM2QTQ4LDQ4LDAsMCwwLDIwMCw3MlpNMTc5LDIwNy44OWwwLC4xMS0xMS03LjMzVjE2OGgyMS42Wk0yMDAsMTUySDE2OFY4OGgzMmEzMiwzMiwwLDEsMSwwLDY0WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic22": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzdBNTVEMSIgc3R5bGU9ImNvbG9yOiM3QTU1RDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ3LjQ0LDE3My43NWEuNjguNjgsMCwwLDAsMC0uMTRMMjMxLjA1LDg5LjQ0YzAtLjA2LDAtLjEyLDAtLjE4QTYwLjA4LDYwLjA4LDAsMCwwLDE3Miw0MEg4My44OWE1OS44OCw1OS44OCwwLDAsMC01OSw0OS41Mkw4LjU4LDE3My42MWEuNjguNjgsMCwwLDAsMCwuMTQsMzYsMzYsMCwwLDAsNjAuOSwzMS43MWwuMzUtLjM3TDEwOS41MiwxNjBoMzdsMzkuNzEsNDUuMDljLjExLjEzLjIzLjI1LjM1LjM3QTM2LjA4LDM2LjA4LDAsMCwwLDIxMiwyMTZhMzYsMzYsMCwwLDAsMzUuNDMtNDIuMjVaTTEwNCwxMTJIOTZ2OGE4LDgsMCwwLDEtMTYsMHYtOEg3MmE4LDgsMCwwLDEsMC0xNmg4Vjg4YTgsOCwwLDAsMSwxNiwwdjhoOGE4LDgsMCwwLDEsMCwxNlptNDAtOGE4LDgsMCwwLDEsOC04aDI0YTgsOCwwLDAsMSwwLDE2SDE1MkE4LDgsMCwwLDEsMTQ0LDEwNFptODQuMzcsODcuNDdhMTkuODQsMTkuODQsMCwwLDEtMTIuOSw4LjIzQTIwLjA5LDIwLjA5LDAsMCwxLDE5OCwxOTQuMzFMMTY3LjgsMTYwSDE3MmE2MCw2MCwwLDAsMCw1MS0yOC4zOGw4Ljc0LDQ1QTE5LjgyLDE5LjgyLDAsMCwxLDIyOC4zNywxOTEuNDdaIj48L3BhdGg+PC9zdmc+",
 "ic23": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzhBNUEzQiIgc3R5bGU9ImNvbG9yOiM4QTVBM0IiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjA4LDgwSDMyYTgsOCwwLDAsMC04LDh2NDhhOTYuMyw5Ni4zLDAsMCwwLDMyLjU0LDcySDMyYTgsOCwwLDAsMCwwLDE2SDIwOGE4LDgsMCwwLDAsMC0xNkgxODMuNDZhOTYuNTksOTYuNTksMCwwLDAsMjctNDAuMDlBNDAsNDAsMCwwLDAsMjQ4LDEyOHYtOEE0MCw0MCwwLDAsMCwyMDgsODBabTI0LDQ4YTI0LDI0LDAsMCwxLTE3LjIsMjMsOTUuNzgsOTUuNzgsMCwwLDAsMS4yLTE1Vjk3LjM4QTI0LDI0LDAsMCwxLDIzMiwxMjBaTTExMiw1NlYyNGE4LDgsMCwwLDEsMTYsMFY1NmE4LDgsMCwwLDEtMTYsMFptMzIsMFYyNGE4LDgsMCwwLDEsMTYsMFY1NmE4LDgsMCwwLDEtMTYsMFpNODAsNTZWMjRhOCw4LDAsMCwxLDE2LDBWNTZhOCw4LDAsMCwxLTE2LDBaIj48L3BhdGg+PC9zdmc+",
 "ic24": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzhBNUEzQiIgc3R5bGU9ImNvbG9yOiM4QTVBM0IiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjA4LDgwSDMyYTgsOCwwLDAsMC04LDh2NDhhOTYuMyw5Ni4zLDAsMCwwLDMyLjU0LDcySDMyYTgsOCwwLDAsMCwwLDE2SDIwOGE4LDgsMCwwLDAsMC0xNkgxODMuNDZhOTYuNTksOTYuNTksMCwwLDAsMjctNDAuMDlBNDAsNDAsMCwwLDAsMjQ4LDEyOHYtOEE0MCw0MCwwLDAsMCwyMDgsODBabTI0LDQ4YTI0LDI0LDAsMCwxLTE3LjIsMjMsOTUuNzgsOTUuNzgsMCwwLDAsMS4yLTE1Vjk3LjM4QTI0LDI0LDAsMCwxLDIzMiwxMjBaTTExMiw1NlYyNGE4LDgsMCwwLDEsMTYsMFY1NmE4LDgsMCwwLDEtMTYsMFptMzIsMFYyNGE4LDgsMCwwLDEsMTYsMFY1NmE4LDgsMCwwLDEtMTYsMFpNODAsNTZWMjRhOCw4LDAsMCwxLDE2LDBWNTZhOCw4LDAsMCwxLTE2LDBaIj48L3BhdGg+PC9zdmc+",
 "ic25": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzBGOEE4QSIgc3R5bGU9ImNvbG9yOiMwRjhBOEEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQxLjU3LDE3MS4yLDE0MS4zMyw5NmwyMy40Ni0xNy42QTgsOCwwLDAsMCwxNjgsNzJhNDAsNDAsMCwxLDAtODAsMCw4LDgsMCwwLDAsMTYsMCwyNCwyNCwwLDAsMSw0Ny42OS0zLjc4TDE0LjQzLDE3MS4yQTE2LDE2LDAsMCwwLDI0LDIwMEgyMzJhMTYsMTYsMCwwLDAsOS42LTI4LjhaTTMyLjczLDE4NEM1My42LDE3MC41OSw4OS40OSwxNTIsMTI4LDE1MnM3NC40LDE4LjU5LDk1LjI3LDMyWiI+PC9wYXRoPjwvc3ZnPg==",
 "ic26": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzUuNTgsOTguMDZhMTYsMTYsMCwwLDEtMy4yMy0xMy40NEMzOS43OCw0OS41LDgwLDI0LDEyOCwyNHM4OC4yMiwyNS41LDk1LjY1LDYwLjYyQTE2LDE2LDAsMCwxLDIwNy45MywxMDRINDguMDdBMTYsMTYsMCwwLDEsMzUuNTgsOTguMDZabTE5My42OCw1NC40Mi00MS4xMywxNUwxNTEsMTUyLjU3YTgsOCwwLDAsMC01Ljk0LDBsLTM3LDE0LjgxTDcxLDE1Mi41N2E4LDgsMCwwLDAtNS43LS4wOWwtNDQsMTZhOCw4LDAsMCwwLDUuNDcsMTVMNDAsMTc4LjY5VjE4NGE0MCw0MCwwLDAsMCw0MCw0MGg5NmE0MCw0MCwwLDAsMCw0MC00MHYtOS42N2wxOC43My02LjgxYTgsOCwwLDEsMC01LjQ3LTE1Wk0yNCwxMzZIMjMyYTgsOCwwLDAsMCwwLTE2SDI0YTgsOCwwLDAsMCwwLDE2WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic27": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjEyLjkyLDE3LjcxYTcuODksNy44OSwwLDAsMC02Ljg2LTEuNDZsLTEyOCwzMkE4LDgsMCwwLDAsNzIsNTZWMTY2LjFBMzYsMzYsMCwxLDAsODgsMTk2VjEwMi4yNWwxMTItMjhWMTM0LjFBMzYsMzYsMCwxLDAsMjE2LDE2NFYyNEE4LDgsMCwwLDAsMjEyLjkyLDE3LjcxWiI+PC9wYXRoPjwvc3ZnPg==",
 "ic28": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAwLDY0VjE5MmExNiwxNiwwLDAsMS0xNiwxNkgxNjhhMTYsMTYsMCwwLDEtMTYtMTZWMTM2SDEwNHY1NmExNiwxNiwwLDAsMS0xNiwxNkg3MmExNiwxNiwwLDAsMS0xNi0xNlY2NEExNiwxNiwwLDAsMSw3Miw0OEg4OGExNiwxNiwwLDAsMSwxNiwxNnY1Nmg0OFY2NGExNiwxNiwwLDAsMSwxNi0xNmgxNkExNiwxNiwwLDAsMSwyMDAsNjRaTTM2LDcySDMyQTE2LDE2LDAsMCwwLDE2LDg4djMySDguMjdBOC4xOCw4LjE4LDAsMCwwLDAsMTI3LjQ3LDgsOCwwLDAsMCw4LDEzNmg4djMyYTE2LDE2LDAsMCwwLDE2LDE2aDRhNCw0LDAsMCwwLDQtNFY3NkE0LDQsMCwwLDAsMzYsNzJabTIyMCw1NS40N2E4LjE4LDguMTgsMCwwLDAtOC4yNS03LjQ3SDI0MFY4OGExNiwxNiwwLDAsMC0xNi0xNmgtNGE0LDQsMCwwLDAtNCw0VjE4MGE0LDQsMCwwLDAsNCw0aDRhMTYsMTYsMCwwLDAsMTYtMTZWMTM2aDhBOCw4LDAsMCwwLDI1NiwxMjcuNDdaIj48L3BhdGg+PC9zdmc+",
 "ic29": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDEyOGEzOS4zLDM5LjMsMCwwLDAtNi4yNy41TDE3NS40OSwzNy4xOUE4LDgsMCwwLDAsMTY4LDMySDEzNmE4LDgsMCwwLDAsMCwxNmgyNi40NmwzMi4zLDg2LjEzYTQwLjEzLDQwLjEzLDAsMCwwLTE4LDI1Ljg3SDEzNi41NGwtMjUtNjYuODFBOCw4LDAsMCwwLDEwNCw4OEgyNGE4LDgsMCwwLDAsMCwxNmg4djEzLjM5QTU2LjEyLDU2LjEyLDAsMCwwLDAsMTY4YTgsOCwwLDAsMCw4LDhoOC44YTQwLDQwLDAsMCwwLDc4LjQsMGg4MS42QTQwLDQwLDAsMSwwLDIxNiwxMjhaTTU2LDE5MmEyNCwyNCwwLDAsMS0yMi42Mi0xNkg3OC42MkEyNCwyNCwwLDAsMSw1NiwxOTJabTE2MCwwYTI0LDI0LDAsMCwxLTE1LjQzLTQyLjM2bDcuOTQsMjEuMTdhOCw4LDAsMCwwLDE1LTUuNjJMMjE1LjU1LDE0NEgyMTZhMjQsMjQsMCwwLDEsMCw0OFoiPjwvcGF0aD48L3N2Zz4=",
 "ic30": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LjU3LDM5LjQzQTgwLDgwLDAsMCwwLDgzLjkxLDEyMC43OEwyOC42OSwxNzZBMTUuODYsMTUuODYsMCwwLDAsMjQsMTg3LjMxVjIxNmExNiwxNiwwLDAsMCwxNiwxNkg3MmE4LDgsMCwwLDAsOC04VjIwOEg5NmE4LDgsMCwwLDAsOC04VjE4NGgxNmE4LDgsMCwwLDAsNS42Ni0yLjM0bDkuNTYtOS41N0E3OS43Myw3OS43MywwLDAsMCwxNjAsMTc2aC4xQTgwLDgwLDAsMCwwLDIxNi41NywzOS40M1pNMTgwLDkyYTE2LDE2LDAsMSwxLDE2LTE2QTE2LDE2LDAsMCwxLDE4MCw5MloiPjwvcGF0aD48L3N2Zz4=",
 "ic31": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQxLDY5LjY2LDIyMS42Niw1MC4zNGE4LDgsMCwwLDAtMTEuMzIsMTEuMzJMMjI5LjY2LDgxQTgsOCwwLDAsMSwyMzIsODYuNjNWMTY4YTgsOCwwLDAsMS0xNiwwVjEyOGEyNCwyNCwwLDAsMC0yNC0yNEgxNzZWNTZhMjQsMjQsMCwwLDAtMjQtMjRINzJBMjQsMjQsMCwwLDAsNDgsNTZWMjA4SDMyYTgsOCwwLDAsMCwwLDE2SDE5MmE4LDgsMCwwLDAsMC0xNkgxNzZWMTIwaDE2YTgsOCwwLDAsMSw4LDh2NDBhMjQsMjQsMCwwLDAsNDgsMFY4Ni42M0EyMy44NSwyMy44NSwwLDAsMCwyNDEsNjkuNjZaTTE0NCwxMjBIODBhOCw4LDAsMCwxLDAtMTZoNjRhOCw4LDAsMCwxLDAsMTZaIj48L3BhdGg+PC9zdmc+",
 "ic32": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTI4LDI0QTEwNCwxMDQsMCwxLDAsMjMyLDEyOCwxMDQuMTEsMTA0LjExLDAsMCwwLDEyOCwyNFptOCwzOS4zOCwyNC43OS0xNy4wNWE4OC40MSw4OC40MSwwLDAsMSwzNi4xOCwyN2wtOCwyNi45NGMtLjIsMC0uNDEuMS0uNjEuMTdsLTIyLjgyLDcuNDFhNy41OSw3LjU5LDAsMCwwLTEsLjRMMTM2LDg4LjYyYzAtLjIsMC0uNDEsMC0uNjJWNjRDMTM2LDYzLjc5LDEzNiw2My41OCwxMzYsNjMuMzhaTTk1LjI0LDQ2LjMzLDEyMCw2My4zOGMwLC4yLDAsLjQxLDAsLjYyVjg4YzAsLjIxLDAsLjQyLDAsLjYyTDkxLjQ0LDEwOC4yOWE3LjU5LDcuNTksMCwwLDAtMS0uNGwtMjIuODItNy40MWMtLjItLjA3LS40MS0uMTItLjYxLS4xN2wtOC0yNi45NEE4OC40MSw4OC40MSwwLDAsMSw5NS4yNCw0Ni4zM1ptLTEzLDEyOS4wOUg1My45YTg3LjQsODcuNCwwLDAsMS0xMy43OS00My4wN2wyMi0xNi44OGE1Ljc3LDUuNzcsMCwwLDAsLjU4LjIybDIyLjgzLDcuNDJhNy44Myw3LjgzLDAsMCwwLC45My4yMmwxMC43OSwzMS40MmMtLjE1LjE4LS4zLjM2LS40NC41NUw4Mi43LDE3NC43MUE3LjgsNy44LDAsMCwwLDgyLjI0LDE3NS40MlpNMTUwLjY5LDIxM2E4OC4xNiw4OC4xNiwwLDAsMS00NS4zOCwwTDk1LjI1LDE4NC42Yy4xMy0uMTYuMjctLjMxLjM5LS40OGwxNC4xMS0xOS40MmE3LjY2LDcuNjYsMCwwLDAsLjQ2LS43aDM1LjU4YTcuNjYsNy42NiwwLDAsMCwuNDYuN2wxNC4xMSwxOS40MmMuMTIuMTcuMjYuMzIuMzkuNDhabTIzLjA3LTM3LjYxYTcuOCw3LjgsMCwwLDAtLjQ2LS43MUwxNTkuMTksMTU1LjNjLS4xNC0uMTktLjI5LS4zNy0uNDQtLjU1bDEwLjc5LTMxLjQyYTcuODMsNy44MywwLDAsMCwuOTMtLjIybDIyLjgzLTcuNDJhNS43Nyw1Ljc3LDAsMCwwLC41OC0uMjJsMjIsMTYuODhhODcuNCw4Ny40LDAsMCwxLTEzLjc5LDQzLjA3WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic33": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTI4LDI0QTEwNCwxMDQsMCwxLDAsMjMyLDEyOCwxMDQuMTEsMTA0LjExLDAsMCwwLDEyOCwyNFptODgsMTA0YTg3LjYyLDg3LjYyLDAsMCwxLTYuNCwzMi45NGwtNDQuNy0yNy40OWExNS45MiwxNS45MiwwLDAsMC02LjI0LTIuMjNsLTIyLjgyLTMuMDhhMTYuMTEsMTYuMTEsMCwwLDAtMTYsNy44NmgtOC43MmwtMy44LTcuODZhMTUuOTEsMTUuOTEsMCwwLDAtMTEtOC42N2wtOC0xLjczTDk2LjE0LDEwNGgxNi43MWExNi4wNiwxNi4wNiwwLDAsMCw3LjczLTJsMTIuMjUtNi43NmExNi42MiwxNi42MiwwLDAsMCwzLTIuMTRsMjYuOTEtMjQuMzRBMTUuOTMsMTUuOTMsMCwwLDAsMTY2LDQ5LjFsLS4zNi0uNjVBODguMTEsODguMTEsMCwwLDEsMjE2LDEyOFpNNDAsMTI4YTg3LjUzLDg3LjUzLDAsMCwxLDguNTQtMzcuOGwxMS4zNCwzMC4yN2ExNiwxNiwwLDAsMCwxMS42MiwxMGwyMS40Myw0LjYxTDk2Ljc0LDE0M2ExNi4wOSwxNi4wOSwwLDAsMCwxNC40LDloMS40OGwtNy4yMywxNi4yM2ExNiwxNiwwLDAsMCwyLjg2LDE3LjM3bC4xNC4xNEwxMjgsMjA1Ljk0bC0xLjk0LDEwQTg4LjExLDg4LjExLDAsMCwxLDQwLDEyOFoiPjwvcGF0aD48L3N2Zz4=",
 "ic34": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjEzLjg1LDEyNS40NmwtMTEyLDEyMGE4LDgsMCwwLDEtMTMuNjktN2wxNC42Ni03My4zM0w0NS4xOSwxNDMuNDlhOCw4LDAsMCwxLTMtMTNsMTEyLTEyMGE4LDgsMCwwLDEsMTMuNjksN0wxNTMuMTgsOTAuOWw1Ny42MywyMS42MWE4LDgsMCwwLDEsMywxMi45NVoiPjwvcGF0aD48L3N2Zz4=",
 "ic35": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTk4LjEzLDE5NC44NUE4LDgsMCwwLDEsMTkyLDIwOEgyNGE4LDgsMCwwLDEtNi4xMi0xMy4xNWMxNC45NC0xNy43OCwzMy41Mi0zMC40MSw1NC4xNy0zNy4xN2E2OCw2OCwwLDEsMSw3MS45LDBDMTY0LjYsMTY0LjQ0LDE4My4xOCwxNzcuMDcsMTk4LjEzLDE5NC44NVpNMjU1LjE4LDE1NGE4LDgsMCwwLDEtNi45NCw0LDcuOTIsNy45MiwwLDAsMS00LTEuMDdsLTQuNjctMi43YTIzLjkyLDIzLjkyLDAsMCwxLTcuNTgsNC4zOVYxNjRhOCw4LDAsMCwxLTE2LDB2LTUuMzhhMjMuOTIsMjMuOTIsMCwwLDEtNy41OC00LjM5bC00LjY3LDIuN2E3LjkyLDcuOTIsMCwwLDEtNCwxLjA3LDgsOCwwLDAsMS00LTE0LjkzbDQuNjYtMi42OWEyMy42LDIzLjYsMCwwLDEsMC04Ljc2bC00LjY2LTIuNjlhOCw4LDAsMSwxLDgtMTMuODZsNC42NywyLjdhMjMuOTIsMjMuOTIsMCwwLDEsNy41OC00LjM5VjEwOGE4LDgsMCwwLDEsMTYsMHY1LjM4YTIzLjkyLDIzLjkyLDAsMCwxLDcuNTgsNC4zOWw0LjY3LTIuN2E4LDgsMCwxLDEsOCwxMy44NmwtNC42NiwyLjY5YTIzLjYsMjMuNiwwLDAsMSwwLDguNzZsNC42NiwyLjY5QTgsOCwwLDAsMSwyNTUuMTgsMTU0Wk0yMjQsMTQ0YTgsOCwwLDEsMC04LThBOCw4LDAsMCwwLDIyNCwxNDRaIj48L3BhdGg+PC9zdmc+",
 "ic36": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMxLjY5LDkzLjgxLDIxNy4zNSw0My42QTE2LjA3LDE2LjA3LDAsMCwwLDIwMiwzMkg1NEExNi4wNywxNi4wNywwLDAsMCwzOC42NSw0My42TDI0LjMxLDkzLjgxQTcuOTQsNy45NCwwLDAsMCwyNCw5NnYxNmE0MCw0MCwwLDAsMCwxNiwzMnY3MmE4LDgsMCwwLDAsOCw4SDIwOGE4LDgsMCwwLDAsOC04VjE0NGE0MCw0MCwwLDAsMCwxNi0zMlY5NkE3Ljk0LDcuOTQsMCwwLDAsMjMxLjY5LDkzLjgxWk04OCwxMTJhMjQsMjQsMCwwLDEtMzUuMTIsMjEuMjYsNy44OCw3Ljg4LDAsMCwwLTEuODItMS4wNkEyNCwyNCwwLDAsMSw0MCwxMTJ2LThIODhabTY0LDBhMjQsMjQsMCwwLDEtNDgsMHYtOGg0OFptNjQsMGEyNCwyNCwwLDAsMS0xMS4wNywyMC4yLDguMDgsOC4wOCwwLDAsMC0xLjgsMS4wNUEyNCwyNCwwLDAsMSwxNjgsMTEydi04aDQ4WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic37": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjM4LDgyLjczQTgsOCwwLDAsMCwyMzIsODBIMTg3LjYzTDEzNCwxOC43M2E4LDgsMCwwLDAtMTIsMEw2OC4zNyw4MEgyNGE4LDgsMCwwLDAtNy45Myw5LjA2TDMxLjE0LDIwMi4xMkExNi4wNiwxNi4wNiwwLDAsMCw0NywyMTZIMjA5YTE2LjA2LDE2LjA2LDAsMCwwLDE1Ljg2LTEzLjg4TDIzOS45Myw4OS4wNkE4LDgsMCwwLDAsMjM4LDgyLjczWk04MS42LDE4NGE3LjMyLDcuMzIsMCwwLDEtLjgxLDAsOCw4LDAsMCwxLTgtNy4ybC01LjYtNTZhOCw4LDAsMCwxLDE1LjkyLTEuNmw1LjYsNTZBOCw4LDAsMCwxLDgxLjYsMTg0Wm01NC40LThhOCw4LDAsMCwxLTE2LDBWMTIwYTgsOCwwLDAsMSwxNiwwWk04OS42Myw4MCwxMjgsMzYuMTUsMTY2LjM3LDgwWm05OS4xMyw0MC44LTUuNiw1NmE4LDgsMCwwLDEtNy45NSw3LjIsNy4zMiw3LjMyLDAsMCwxLS44MSwwLDgsOCwwLDAsMS03LjE2LTguNzZsNS42LTU2YTgsOCwwLDAsMSwxNS45MiwxLjZaIj48L3BhdGg+PC9zdmc+",
 "ic38": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTIwLDU2djQ4YTE2LDE2LDAsMCwxLTE2LDE2SDU2YTE2LDE2LDAsMCwxLTE2LTE2VjU2QTE2LDE2LDAsMCwxLDU2LDQwaDQ4QTE2LDE2LDAsMCwxLDEyMCw1NlptODAtMTZIMTUyYTE2LDE2LDAsMCwwLTE2LDE2djQ4YTE2LDE2LDAsMCwwLDE2LDE2aDQ4YTE2LDE2LDAsMCwwLDE2LTE2VjU2QTE2LDE2LDAsMCwwLDIwMCw0MFptLTk2LDk2SDU2YTE2LDE2LDAsMCwwLTE2LDE2djQ4YTE2LDE2LDAsMCwwLDE2LDE2aDQ4YTE2LDE2LDAsMCwwLDE2LTE2VjE1MkExNiwxNiwwLDAsMCwxMDQsMTM2Wm05NiwwSDE1MmExNiwxNiwwLDAsMC0xNiwxNnY0OGExNiwxNiwwLDAsMCwxNiwxNmg0OGExNiwxNiwwLDAsMCwxNi0xNlYxNTJBMTYsMTYsMCwwLDAsMjAwLDEzNloiPjwvcGF0aD48L3N2Zz4=",
 "ic39": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDcySDE4MC45MmMuMzktLjMzLjc5LS42NSwxLjE3LTFBMjkuNTMsMjkuNTMsMCwwLDAsMTkyLDQ5LjU3LDMyLjYyLDMyLjYyLDAsMCwwLDE1OC40NCwxNiwyOS41MywyOS41MywwLDAsMCwxMzcsMjUuOTFhNTQuOTQsNTQuOTQsMCwwLDAtOSwxNC40OCw1NC45NCw1NC45NCwwLDAsMC05LTE0LjQ4QTI5LjUzLDI5LjUzLDAsMCwwLDk3LjU2LDE2LDMyLjYyLDMyLjYyLDAsMCwwLDY0LDQ5LjU3LDI5LjUzLDI5LjUzLDAsMCwwLDczLjkxLDcxYy4zOC4zMy43OC42NSwxLjE3LDFINDBBMTYsMTYsMCwwLDAsMjQsODh2MzJhMTYsMTYsMCwwLDAsMTYsMTZ2NjRhMTYsMTYsMCwwLDAsMTYsMTZoNjBhNCw0LDAsMCwwLDQtNFYxMjBINDBWODhoODB2MzJoMTZWODhoODB2MzJIMTM2djkyYTQsNCwwLDAsMCw0LDRoNjBhMTYsMTYsMCwwLDAsMTYtMTZWMTM2YTE2LDE2LDAsMCwwLDE2LTE2Vjg4QTE2LDE2LDAsMCwwLDIxNiw3MlpNODQuNTEsNTlhMTMuNjksMTMuNjksMCwwLDEtNC41LTEwQTE2LjYyLDE2LjYyLDAsMCwxLDk2LjU5LDMyaC40OWExMy42OSwxMy42OSwwLDAsMSwxMCw0LjVjOC4zOSw5LjQ4LDExLjM1LDI1LjIsMTIuMzksMzQuOTJDMTA5LjcxLDcwLjM5LDk0LDY3LjQzLDg0LjUxLDU5Wm04NywwYy05LjQ5LDguNC0yNS4yNCwxMS4zNi0zNSwxMi40QzEzNy43LDYwLjg5LDE0MSw0NS41LDE0OSwzNi41MWExMy42OSwxMy42OSwwLDAsMSwxMC00LjVoLjQ5QTE2LjYyLDE2LjYyLDAsMCwxLDE3Niw0OS4wOCwxMy42OSwxMy42OSwwLDAsMSwxNzEuNDksNTlaIj48L3BhdGg+PC9zdmc+",
 "ic40": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDcySDE4MC45MmMuMzktLjMzLjc5LS42NSwxLjE3LTFBMjkuNTMsMjkuNTMsMCwwLDAsMTkyLDQ5LjU3LDMyLjYyLDMyLjYyLDAsMCwwLDE1OC40NCwxNiwyOS41MywyOS41MywwLDAsMCwxMzcsMjUuOTFhNTQuOTQsNTQuOTQsMCwwLDAtOSwxNC40OCw1NC45NCw1NC45NCwwLDAsMC05LTE0LjQ4QTI5LjUzLDI5LjUzLDAsMCwwLDk3LjU2LDE2LDMyLjYyLDMyLjYyLDAsMCwwLDY0LDQ5LjU3LDI5LjUzLDI5LjUzLDAsMCwwLDczLjkxLDcxYy4zOC4zMy43OC42NSwxLjE3LDFINDBBMTYsMTYsMCwwLDAsMjQsODh2MzJhMTYsMTYsMCwwLDAsMTYsMTZ2NjRhMTYsMTYsMCwwLDAsMTYsMTZoNjBhNCw0LDAsMCwwLDQtNFYxMjBINDBWODhoODB2MzJoMTZWODhoODB2MzJIMTM2djkyYTQsNCwwLDAsMCw0LDRoNjBhMTYsMTYsMCwwLDAsMTYtMTZWMTM2YTE2LDE2LDAsMCwwLDE2LTE2Vjg4QTE2LDE2LDAsMCwwLDIxNiw3MlpNODQuNTEsNTlhMTMuNjksMTMuNjksMCwwLDEtNC41LTEwQTE2LjYyLDE2LjYyLDAsMCwxLDk2LjU5LDMyaC40OWExMy42OSwxMy42OSwwLDAsMSwxMCw0LjVjOC4zOSw5LjQ4LDExLjM1LDI1LjIsMTIuMzksMzQuOTJDMTA5LjcxLDcwLjM5LDk0LDY3LjQzLDg0LjUxLDU5Wm04NywwYy05LjQ5LDguNC0yNS4yNCwxMS4zNi0zNSwxMi40QzEzNy43LDYwLjg5LDE0MSw0NS41LDE0OSwzNi41MWExMy42OSwxMy42OSwwLDAsMSwxMC00LjVoLjQ5QTE2LjYyLDE2LjYyLDAsMCwxLDE3Niw0OS4wOCwxMy42OSwxMy42OSwwLDAsMSwxNzEuNDksNTlaIj48L3BhdGg+PC9zdmc+",
 "ic41": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjM5LjczLDIwOEgyMjRWOTZhMTYsMTYsMCwwLDAtMTYtMTZIMTY0YTQsNCwwLDAsMC00LDRWMjA4SDE0NFYzMi40MWExNi40MywxNi40MywwLDAsMC02LjE2LTEzLDE2LDE2LDAsMCwwLTE4LjcyLS42OUwzOS4xMiw3MkExNiwxNiwwLDAsMCwzMiw4NS4zNFYyMDhIMTYuMjdBOC4xOCw4LjE4LDAsMCwwLDgsMjE1LjQ3LDgsOCwwLDAsMCwxNiwyMjRIMjQwYTgsOCwwLDAsMCw4LTguNTNBOC4xOCw4LjE4LDAsMCwwLDIzOS43MywyMDhaTTc2LDE4NGE4LDgsMCwwLDEtOC41Myw4QTguMTgsOC4xOCwwLDAsMSw2MCwxODMuNzJWMTY4LjI3QTguMTksOC4xOSwwLDAsMSw2Ny40NywxNjAsOCw4LDAsMCwxLDc2LDE2OFptMC01NmE4LDgsMCwwLDEtOC41Myw4QTguMTksOC4xOSwwLDAsMSw2MCwxMjcuNzJWMTEyLjI3QTguMTksOC4xOSwwLDAsMSw2Ny40NywxMDQsOCw4LDAsMCwxLDc2LDExMlptNDAsNTZhOCw4LDAsMCwxLTguNTMsOCw4LjE4LDguMTgsMCwwLDEtNy40Ny04LjI2VjE2OC4yN2E4LjE5LDguMTksMCwwLDEsNy40Ny04LjI2LDgsOCwwLDAsMSw4LjUzLDhabTAtNTZhOCw4LDAsMCwxLTguNTMsOCw4LjE5LDguMTksMCwwLDEtNy40Ny04LjI2VjExMi4yN2E4LjE5LDguMTksMCwwLDEsNy40Ny04LjI2LDgsOCwwLDAsMSw4LjUzLDhaIj48L3BhdGg+PC9zdmc+",
 "ic42": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDIyNEgyMDhWMzJoOGE4LDgsMCwwLDAsMC0xNkg0MGE4LDgsMCwwLDAsMCwxNmg4VjIyNEgyNGE4LDgsMCwwLDAsMCwxNkgyMzJhOCw4LDAsMCwwLDAtMTZaTTg4LDU2aDI0YTgsOCwwLDAsMSwwLDE2SDg4YTgsOCwwLDAsMSwwLTE2Wm0wLDQwaDI0YTgsOCwwLDAsMSwwLDE2SDg4YTgsOCwwLDAsMSwwLTE2Wm0tOCw0OGE4LDgsMCwwLDEsOC04aDI0YTgsOCwwLDAsMSwwLDE2SDg4QTgsOCwwLDAsMSw4MCwxNDRabTcyLDgwSDEwNFYxODRoNDhabTE2LTcySDE0NGE4LDgsMCwwLDEsMC0xNmgyNGE4LDgsMCwwLDEsMCwxNlptMC00MEgxNDRhOCw4LDAsMCwxLDAtMTZoMjRhOCw4LDAsMCwxLDAsMTZabTAtNDBIMTQ0YTgsOCwwLDAsMSwwLTE2aDI0YTgsOCwwLDAsMSwwLDE2WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic43": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDgwSDE5OS40NGE2NCw2NCwwLDAsMS0xMC4xOSw3Ny4yNmMtOC41Miw4LjY5LTE5LjYxLDE2LjkyLTMxLjg1LDI0LjUxYTQsNCwwLDAsMS00LjkxLS41OWwtMzQuODQtMzQuODRhOCw4LDAsMCwwLTExLjQ5LjE4LDguMjMsOC4yMywwLDAsMCwuNDEsMTEuMzhsMjkuODgsMjkuODhhNCw0LDAsMCwxLTEsNi4zOUM5NS43NCwyMTQuNzksNTMsMjI4LjU0LDQ2Ljc4LDIzMC40OGExNiwxNiwwLDAsMS0yMS4yNi0yMS4yNmMyLjczLTguNzEsMjktOTAuMjcsNjQuODYtMTMzLjM1YTQsNCwwLDAsMSw1LjktLjI2bDQyLjA1LDQyLjA2YTgsOCwwLDAsMCwxMS43MS0uNDMsOC4xOSw4LjE5LDAsMCwwLS42LTExLjFMMTA4LjA4LDY0Ljc4YTQsNCwwLDAsMSwuNjMtNi4xOCw2NCw2NCwwLDAsMSw2Ny4yOC0yVjI0YTgsOCwwLDAsMSw4LjU0LThBOC4xOCw4LjE4LDAsMCwxLDE5MiwyNC4yOFY1Mi42OWwyNi4zNC0yNi4zNWE4LDgsMCwwLDEsMTEuMzIsMTEuMzJMMjAzLjMxLDY0aDI4LjQxQTguMTgsOC4xOCwwLDAsMSwyNDAsNzEuNDcsOCw4LDAsMCwxLDIzMiw4MFoiPjwvcGF0aD48L3N2Zz4=",
 "ic44": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzhBNUEzQiIgc3R5bGU9ImNvbG9yOiM4QTVBM0IiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzUuNTgsOTguMDZhMTYsMTYsMCwwLDEtMy4yMy0xMy40NEMzOS43OCw0OS41LDgwLDI0LDEyOCwyNHM4OC4yMiwyNS41LDk1LjY1LDYwLjYyQTE2LDE2LDAsMCwxLDIwNy45MywxMDRINDguMDdBMTYsMTYsMCwwLDEsMzUuNTgsOTguMDZabTE5My42OCw1NC40Mi00MS4xMywxNUwxNTEsMTUyLjU3YTgsOCwwLDAsMC01Ljk0LDBsLTM3LDE0LjgxTDcxLDE1Mi41N2E4LDgsMCwwLDAtNS43LS4wOWwtNDQsMTZhOCw4LDAsMCwwLDUuNDcsMTVMNDAsMTc4LjY5VjE4NGE0MCw0MCwwLDAsMCw0MCw0MGg5NmE0MCw0MCwwLDAsMCw0MC00MHYtOS42N2wxOC43My02LjgxYTgsOCwwLDEsMC01LjQ3LTE1Wk0yNCwxMzZIMjMyYTgsOCwwLDAsMCwwLTE2SDI0YTgsOCwwLDAsMCwwLDE2WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic45": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzBGOEE4QSIgc3R5bGU9ImNvbG9yOiMwRjhBOEEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMwLjkzLDIyMGE4LDgsMCwwLDEtNi45Myw0SDMyYTgsOCwwLDAsMS02LjkyLTEyYzE1LjIzLTI2LjMzLDM4LjctNDUuMjEsNjYuMDktNTQuMTZhNzIsNzIsMCwxLDEsNzMuNjYsMGMyNy4zOSw4Ljk1LDUwLjg2LDI3LjgzLDY2LjA5LDU0LjE2QTgsOCwwLDAsMSwyMzAuOTMsMjIwWiI+PC9wYXRoPjwvc3ZnPg==",
 "ic46": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDMyYTgsOCwwLDAsMC04LThjLTQ0LjA4LDAtODkuMzEsNDkuNzEtMTE0LjQzLDgyLjYzQTYwLDYwLDAsMCwwLDMyLDE2NGMwLDMwLjg4LTE5LjU0LDQ0LjczLTIwLjQ3LDQ1LjM3QTgsOCwwLDAsMCwxNiwyMjRIOTJhNjAsNjAsMCwwLDAsNTcuMzctNzcuNTdDMTgyLjMsMTIxLjMxLDIzMiw3Ni4wOCwyMzIsMzJaTTEyNC40MiwxMTMuNTVxNS4xNC02LjY2LDEwLjA5LTEyLjU1QTc2LjIzLDc2LjIzLDAsMCwxLDE1NSwxMjEuNDlxLTUuOSw0Ljk0LTEyLjU1LDEwLjA5QTYwLjU0LDYwLjU0LDAsMCwwLDEyNC40MiwxMTMuNTVabTQyLjctMi42OGE5Mi41Nyw5Mi41NywwLDAsMC0yMi0yMmMzMS43OC0zNC41Myw1NS43NS00NSw2OS45LTQ3LjkxQzIxMi4xNyw1NS4xMiwyMDEuNjUsNzkuMDksMTY3LjEyLDExMC44N1oiPjwvcGF0aD48L3N2Zz4=",
 "ic47": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMwLjY0LDI1LjM2YTMyLDMyLDAsMCwwLTQ1LjI2LDBxLS4yMS4yMS0uNDIuNDVMMTMxLjU1LDg4LjIyLDEyMSw3Ny42NGEyNCwyNCwwLDAsMC0zMy45NSwwbC03Ni42OSw3Ni43YTgsOCwwLDAsMCwwLDExLjMxbDgwLDgwYTgsOCwwLDAsMCwxMS4zMSwwTDE3OC4zNiwxNjlhMjQsMjQsMCwwLDAsMC0zMy45NWwtMTAuNTgtMTAuNTdMMjMwLjE5LDcxYy4xNS0uMTQuMzEtLjI4LjQ1LS40M0EzMiwzMiwwLDAsMCwyMzAuNjQsMjUuMzZaTTk2LDIyOC42OSw3OS4zMiwyMTJsMjIuMzQtMjIuMzVhOCw4LDAsMCwwLTExLjMxLTExLjMxTDY4LDIwMC42OCw1NS4zMiwxODhsMjIuMzQtMjIuMzVhOCw4LDAsMCwwLTExLjMxLTExLjMxTDQ0LDE3Ni42OCwyNy4zMSwxNjBsNTAuMzUtNTAuMzQsNjguNjksNjguNjlaIj48L3BhdGg+PC9zdmc+",
 "ic48": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDE2OGgtOFY3MmEyNCwyNCwwLDAsMC0yNC0yNEg1NkEyNCwyNCwwLDAsMCwzMiw3MnY5NkgyNGE4LDgsMCwwLDAtOCw4djE2YTI0LDI0LDAsMCwwLDI0LDI0SDIxNmEyNCwyNCwwLDAsMCwyNC0yNFYxNzZBOCw4LDAsMCwwLDIzMiwxNjhaTTExMiw3MmgzMmE4LDgsMCwwLDEsMCwxNkgxMTJhOCw4LDAsMCwxLDAtMTZaTTIyNCwxOTJhOCw4LDAsMCwxLTgsOEg0MGE4LDgsMCwwLDEtOC04di04SDIyNFoiPjwvcGF0aD48L3N2Zz4=",
 "ic49": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjI0LDEyMHY5NmE4LDgsMCwwLDEtOCw4SDE2MGE4LDgsMCwwLDEtOC04VjE2NGE0LDQsMCwwLDAtNC00SDEwOGE0LDQsMCwwLDAtNCw0djUyYTgsOCwwLDAsMS04LDhINDBhOCw4LDAsMCwxLTgtOFYxMjBhMTYsMTYsMCwwLDEsNC42OS0xMS4zMWw4MC04MGExNiwxNiwwLDAsMSwyMi42MiwwbDgwLDgwQTE2LDE2LDAsMCwxLDIyNCwxMjBaIj48L3BhdGg+PC9zdmc+",
 "ic50": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDIwOEgyMjRWMTM2bDIuMzQsMi4zNEE4LDgsMCwwLDAsMjM3LjY2LDEyN0wxMzkuMzEsMjguNjhhMTYsMTYsMCwwLDAtMjIuNjIsMEwxOC4zNCwxMjdhOCw4LDAsMCwwLDExLjMyLDExLjMxTDMyLDEzNnY3MkgxNmE4LDgsMCwwLDAsMCwxNkgyNDBhOCw4LDAsMCwwLDAtMTZabS04OCwwSDEwNFYxNjBhNCw0LDAsMCwxLDQtNGg0MGE0LDQsMCwwLDEsNCw0WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic51": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjA4LDQwSDQ4QTI0LDI0LDAsMCwwLDI0LDY0VjE3NmEyNCwyNCwwLDAsMCwyNCwyNGg3MnYxNkg5NmE4LDgsMCwwLDAsMCwxNmg2NGE4LDgsMCwwLDAsMC0xNkgxMzZWMjAwaDcyYTI0LDI0LDAsMCwwLDI0LTI0VjY0QTI0LDI0LDAsMCwwLDIwOCw0MFptMCwxNDRINDhhOCw4LDAsMCwxLTgtOFYxNjBIMjE2djE2QTgsOCwwLDAsMSwyMDgsMTg0WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic52": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAwLDEyOGE3MS42OSw3MS42OSwwLDAsMS0xNS43OCw0NC45MUw4My4wOSw3MS43OEE3MS45NSw3MS45NSwwLDAsMSwyMDAsMTI4Wk01NiwxMjhhNzEuOTUsNzEuOTUsMCwwLDAsMTE2LjkxLDU2LjIyTDcxLjc4LDgzLjA5QTcxLjY5LDcxLjY5LDAsMCwwLDU2LDEyOFptMTgwLDBBMTA4LDEwOCwwLDEsMSwxMjgsMjAsMTA4LjEyLDEwOC4xMiwwLDAsMSwyMzYsMTI4Wm0tMjAsMGE4OCw4OCwwLDEsMC04OCw4OEE4OC4xLDg4LjEsMCwwLDAsMjE2LDEyOFoiPjwvcGF0aD48L3N2Zz4=",
 "ic53": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEwMmMwLDcwLTEwMy43OSwxMjYuNjYtMTA4LjIxLDEyOWE4LDgsMCwwLDEtNy41OCwwQzExOS43OSwyMjguNjYsMTYsMTcyLDE2LDEwMkE2Mi4wNyw2Mi4wNywwLDAsMSw3OCw0MGMyMC42NSwwLDM4LjczLDguODgsNTAsMjMuODlDMTM5LjI3LDQ4Ljg4LDE1Ny4zNSw0MCwxNzgsNDBBNjIuMDcsNjIuMDcsMCwwLDEsMjQwLDEwMloiPjwvcGF0aD48L3N2Zz4=",
 "ic54": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTY4LDEyOGE0MCw0MCwwLDEsMS00MC00MEE0MCw0MCwwLDAsMSwxNjgsMTI4Wm04MC02NFYxOTJhOCw4LDAsMCwxLTgsOEgxNmE4LDgsMCwwLDEtOC04VjY0YTgsOCwwLDAsMSw4LThIMjQwQTgsOCwwLDAsMSwyNDgsNjRabS0xNiw0Ni4zNUE1Ni43OCw1Ni43OCwwLDAsMSwxOTMuNjUsNzJINjIuMzVBNTYuNzgsNTYuNzgsMCwwLDEsMjQsMTEwLjM1djM1LjNBNTYuNzgsNTYuNzgsMCwwLDEsNjIuMzUsMTg0aDEzMS4zQTU2Ljc4LDU2Ljc4LDAsMCwxLDIzMiwxNDUuNjVaIj48L3BhdGg+PC9zdmc+",
 "ic55": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTY4LDEyOGE0MCw0MCwwLDEsMS00MC00MEE0MCw0MCwwLDAsMSwxNjgsMTI4Wm04MC02NFYxOTJhOCw4LDAsMCwxLTgsOEgxNmE4LDgsMCwwLDEtOC04VjY0YTgsOCwwLDAsMSw4LThIMjQwQTgsOCwwLDAsMSwyNDgsNjRabS0xNiw0Ni4zNUE1Ni43OCw1Ni43OCwwLDAsMSwxOTMuNjUsNzJINjIuMzVBNTYuNzgsNTYuNzgsMCwwLDEsMjQsMTEwLjM1djM1LjNBNTYuNzgsNTYuNzgsMCwwLDEsNjIuMzUsMTg0aDEzMS4zQTU2Ljc4LDU2Ljc4LDAsMCwxLDIzMiwxNDUuNjVaIj48L3BhdGg+PC9zdmc+",
 "ic56": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjA4LDU2SDE4MC4yOEwxNjYuNjUsMzUuNTZBOCw4LDAsMCwwLDE2MCwzMkg5NmE4LDgsMCwwLDAtNi42NSwzLjU2TDc1LjcxLDU2SDQ4QTI0LDI0LDAsMCwwLDI0LDgwVjE5MmEyNCwyNCwwLDAsMCwyNCwyNEgyMDhhMjQsMjQsMCwwLDAsMjQtMjRWODBBMjQsMjQsMCwwLDAsMjA4LDU2Wm0tNDQsNzZhMzYsMzYsMCwxLDEtMzYtMzZBMzYsMzYsMCwwLDEsMTY0LDEzMloiPjwvcGF0aD48L3N2Zz4=",
 "ic57": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAwLDI0SDEyMy4zMUExNS44NiwxNS44NiwwLDAsMCwxMTIsMjguNjlMMTAxLjY2LDM5LDkxLjMxLDI4LjY5YTE2LDE2LDAsMCwwLTIyLjYyLDBsLTI0LDI0YTE2LDE2LDAsMCwwLDAsMjIuNjJMNTUsODUuNjYsNDQuNjksOTZBMTUuODYsMTUuODYsMCwwLDAsNDAsMTA3LjMxVjIxNmExNiwxNiwwLDAsMCwxNiwxNkgyMDBhMTYsMTYsMCwwLDAsMTYtMTZWNDBBMTYsMTYsMCwwLDAsMjAwLDI0Wk01Niw2NCw4MCw0MCw5MC4zNCw1MC4zNGwtMjQsMjRaTTE4MC44LDE4NS42YTgsOCwwLDEsMS05LjYsMTIuOEwxMjgsMTY2LDg0LjgsMTk4LjRhOCw4LDAsMCwxLTkuNi0xMi44TDExNC42NywxNTYsNzUuMiwxMjYuNGE4LDgsMCwwLDEsOS42LTEyLjhMMTI4LDE0Nmw0My4yLTMyLjRhOCw4LDAsMCwxLDkuNiwxMi44TDE0MS4zMywxNTZaTTE3Niw3MkgxMzZhOCw4LDAsMCwxLDAtMTZoNDBhOCw4LDAsMCwxLDAsMTZaIj48L3BhdGg+PC9zdmc+",
 "ic58": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzhBNUEzQiIgc3R5bGU9ImNvbG9yOiM4QTVBM0IiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjM5LjcxLDEyNWwtMTYuNDItODhhMTYsMTYsMCwwLDAtMTkuNjEtMTIuNThsLS4zMS4wOUwxNTAuODUsNDBoLTQ1LjdMNTIuNjMsMjQuNTZsLS4zMS0uMDlBMTYsMTYsMCwwLDAsMzIuNzEsMzcuMDVMMTYuMjksMTI1YTE1Ljc3LDE1Ljc3LDAsMCwwLDkuMTIsMTcuNTJBMTYuMjYsMTYuMjYsMCwwLDAsMzIuMTIsMTQ0LDE1LjQ4LDE1LjQ4LDAsMCwwLDQwLDE0MS44NFYxODRhNDAsNDAsMCwwLDAsNDAsNDBoOTZhNDAsNDAsMCwwLDAsNDAtNDBWMTQxLjg1YTE1LjUsMTUuNSwwLDAsMCw3Ljg3LDIuMTYsMTYuMzEsMTYuMzEsMCwwLDAsNi43Mi0xLjQ3QTE1Ljc3LDE1Ljc3LDAsMCwwLDIzOS43MSwxMjVaTTE3NiwyMDhIMTM2VjE5NS4zMWwxMy42Ni0xMy42NWE4LDgsMCwwLDAtMTEuMzItMTEuMzJMMTI4LDE4MC42OWwtMTAuMzQtMTAuMzVhOCw4LDAsMCwwLTExLjMyLDExLjMyTDEyMCwxOTUuMzFWMjA4SDgwYTI0LDI0LDAsMCwxLTI0LTI0VjEyMy4xMUwxMDcuOTMsNTZoNDAuMTRMMjAwLDEyMy4xMVYxODRBMjQsMjQsMCwwLDEsMTc2LDIwOFptLTcyLTY4YTEyLDEyLDAsMSwxLTEyLTEyQTEyLDEyLDAsMCwxLDEwNCwxNDBabTcyLDBhMTIsMTIsMCwxLDEtMTItMTJBMTIsMTIsMCwwLDEsMTc2LDE0MFoiPjwvcGF0aD48L3N2Zz4=",
 "ic59": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEwOGEyOCwyOCwwLDEsMS0yOC0yOEEyOCwyOCwwLDAsMSwyNDAsMTA4Wk03MiwxMDhhMjgsMjgsMCwxLDAtMjgsMjhBMjgsMjgsMCwwLDAsNzIsMTA4Wk05Miw4OEEyOCwyOCwwLDEsMCw2NCw2MCwyOCwyOCwwLDAsMCw5Miw4OFptNzIsMGEyOCwyOCwwLDEsMC0yOC0yOEEyOCwyOCwwLDAsMCwxNjQsODhabTIzLjEyLDYwLjg2YTM1LjMsMzUuMywwLDAsMS0xNi44Ny0yMS4xNCw0NCw0NCwwLDAsMC04NC41LDBBMzUuMjUsMzUuMjUsMCwwLDEsNjksMTQ4LjgyLDQwLDQwLDAsMCwwLDg4LDIyNGEzOS40OCwzOS40OCwwLDAsMCwxNS41Mi0zLjEzLDY0LjA5LDY0LjA5LDAsMCwxLDQ4Ljg3LDAsNDAsNDAsMCwwLDAsMzQuNzMtNzJaIj48L3BhdGg+PC9zdmc+",
 "ic60": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjAwLDgwYTgsOCwwLDAsMCw4LTgsNTYuMDYsNTYuMDYsMCwwLDAtNTYtNTZIODBBMTYsMTYsMCwwLDAsNjQsMzJWODBhMjQsMjQsMCwwLDEtMjQsMjQsOCw4LDAsMCwwLDAsMTZBNDAsNDAsMCwwLDAsODAsODBoMzJ2MjQuNjJhMjMuODcsMjMuODcsMCwwLDEtOSwxOC43NEw4NywxMzYuMTVhMzkuNzksMzkuNzksMCwwLDAtMTUsMzEuMjNWMjI0YTE2LDE2LDAsMCwwLDE2LDE2SDE5MmExNiwxNiwwLDAsMCwxNi0xNlYyMTEuNDdBMjcwLjg4LDI3MC44OCwwLDAsMCwxNzQsODBaTTgwLDMyaDcyYTQwLjA4LDQwLjA4LDAsMCwxLDM5LjIsMzJIODBaIj48L3BhdGg+PC9zdmc+",
 "ic61": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEwNEgyMjguNjRMMjAxLjI1LDU2LjA2QTE2LDE2LDAsMCwwLDE4Ny4zNiw0OEgxNjUuNDJsLTEyLTI5Ljk0QTE1LjkzLDE1LjkzLDAsMCwwLDEzOC41OCw4SDExNy40MmExNS45MywxNS45MywwLDAsMC0xNC44NiwxMC4wNkw5MC41OCw0OEg2OC42NGExNiwxNiwwLDAsMC0xMy44OSw4LjA2TDI3LjM2LDEwNEgxNmE4LDgsMCwwLDAsMCwxNmg4djgwYTE2LDE2LDAsMCwwLDE2LDE2SDY0YTE2LDE2LDAsMCwwLDE2LTE2di04aDk2djhhMTYsMTYsMCwwLDAsMTYsMTZoMjRhMTYsMTYsMCwwLDAsMTYtMTZWMTIwaDhhOCw4LDAsMCwwLDAtMTZaTTgwLDE1Mkg1NmE4LDgsMCwwLDEsMC0xNkg4MGE4LDgsMCwwLDEsMCwxNlptMTIwLDBIMTc2YTgsOCwwLDAsMSwwLTE2aDI0YTgsOCwwLDAsMSwwLDE2Wk00NS43OSwxMDQsNjguNjQsNjRIMTg3LjM2bDIyLjg1LDQwWiI+PC9wYXRoPjwvc3ZnPg==",
 "ic62": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzdBNTVEMSIgc3R5bGU9ImNvbG9yOiM3QTU1RDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNNjQsMjM2YTEyLDEyLDAsMSwxLTEyLTEyQTEyLDEyLDAsMCwxLDY0LDIzNlptMjAtNDRhMTIsMTIsMCwxLDAsMTIsMTJBMTIsMTIsMCwwLDAsODQsMTkyWm0tNjQsMGExMiwxMiwwLDEsMCwxMiwxMkExMiwxMiwwLDAsMCwyMCwxOTJabTMyLTMyYTEyLDEyLDAsMSwwLDEyLDEyQTEyLDEyLDAsMCwwLDUyLDE2MFpNMjQ4LDMySDIxNmE4LDgsMCwwLDAtNS42NiwyLjM0bC0zMC4yLDMwLjJMNTMuMzgsODYuMTlhMTYsMTYsMCwwLDAtOC42OSwyNy4xbDk4LDk4YTE2LDE2LDAsMCwwLDI3LjA5LTguNjZMMTkxLjQ2LDc1Ljg2LDIxOS4zMSw0OEgyNDhhOCw4LDAsMCwwLDAtMTZaIj48L3BhdGg+PC9zdmc+",
 "ic63": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjM2LjUyLDE4Ny4wOWwtMTQzLTk3Ljg3YTM2LDM2LDAsMSwwLTE0LjM4LDE3LjI3bDIxLjM5LDIxLjY5TDc5LjE1LDE0OS41NGwwLDBhMzUuOTEsMzUuOTEsMCwxLDAsMTQuMzgsMTcuMjdsMjYuOTEtMTguNDFMMTcwLDE5OC42NGEzMi4yNiwzMi4yNiwwLDAsMCwyMi43LDkuMzcsMzEuNTIsMzEuNTIsMCwwLDAsNC4xMS0uMjdsLjI4LDAsMzYuMjctNi4xMWE4LDgsMCwwLDAsMy4xOS0xNC41Wm0tMTYyLjM4LTk3QTIwLDIwLDAsMSwxLDgwLDc2LDIwLDIwLDAsMCwxLDc0LjE0LDkwLjEzWm0wLDEwNEEyMCwyMCwwLDEsMSw4MCwxODAsMjAsMjAsMCwwLDEsNzQuMTQsMTk0LjE1Wm02MS0xMDEuNUwxNjkuOTQsNTcuNGEzMi4xOSwzMi4xOSwwLDAsMSwyNi44NC05LjE0bC4yOCwwLDM2LDYuMDdhOC4yMSw4LjIxLDAsMCwxLDYuMDksNC40Miw4LDgsMCwwLDEtMi42NywxMC4xMmwtNjkuOTMsNDcuODVhNCw0LDAsMCwxLTQuNTEsMGwtMjYuMzEtMThBNCw0LDAsMCwxLDEzNS4xOCw5Mi42NVoiPjwvcGF0aD48L3N2Zz4=",
 "ic64": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEyOGExNS44NSwxNS44NSwwLDAsMS00LjY3LDExLjI4bC05Ni4wNSw5Ni4wNmExNiwxNiwwLDAsMS0yMi41NiwwaDBsLTk2LTk2LjA2YTE2LDE2LDAsMCwxLDAtMjIuNTZsOTYuMDUtOTYuMDZhMTYsMTYsMCwwLDEsMjIuNTYsMGw5Ni4wNSw5Ni4wNkExNS44NSwxNS44NSwwLDAsMSwyNDAsMTI4WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic65": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjM5LjU0LDYzYTE1LjkxLDE1LjkxLDAsMCwwLTcuMjUtOS45LDIwMS40OSwyMDEuNDksMCwwLDAtMjA4LjU4LDAsMTYsMTYsMCwwLDAtNS4zNywyMmw5NiwxNTcuMjdhMTYsMTYsMCwwLDAsMjcuMzYsMGw5Ni0xNTcuMjdBMTUuODIsMTUuODIsMCwwLDAsMjM5LjU0LDYzWm0tNTUuMSw2OC41M2E0MCw0MCwwLDAsMC00MS4zOCw2Ny43N0wxMjgsMjI0LDk2LjUsMTcyLjQzYTQwLDQwLDAsMSwwLTQxLjM1LTY3Ljc2TDQ4LjgsOTQuMjZhMTUyLDE1MiwwLDAsMSwxNTguMzksMFoiPjwvcGF0aD48L3N2Zz4=",
 "ic66": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNNjYuMjYsODAuMjNhMTUuMjYsMTUuMjYsMCwwLDEtMS42NS0xMi4xNywxNS41NCwxNS41NCwwLDAsMSwyLTQuNzZMODgsMzIuN1Y4YTgsOCwwLDAsMSw4LjUzLThBOC4xNyw4LjE3LDAsMCwxLDEwNCw4LjI3VjMyLjQyTDEwOS4yNSwzOWEyMy45MSwyMy45MSwwLDAsMCwxOS4xMyw5LDI0LjY3LDI0LjY3LDAsMCwwLDE4LjcxLTkuNDNMMTUyLDMyLjQyVjhhOCw4LDAsMCwxLDguNTMtOEE4LjE3LDguMTcsMCwwLDEsMTY4LDguMjdWMzIuN2wyMS40MiwzMC42YTE1LjU0LDE1LjU0LDAsMCwxLDIsNC43NiwxNS4yNiwxNS4yNiwwLDAsMS0xLjY1LDEyLjE3LDEuNzQsMS43NCwwLDAsMC0uMTEuMThsLTEzLjg2LDIxLjc0QTQsNCwwLDAsMSwxNzIuNCwxMDRIODMuNmE0LDQsMCwwLDEtMy4zNy0xLjg1TDY2LjM3LDgwLjQxQTEuNzQsMS43NCwwLDAsMCw2Ni4yNiw4MC4yM1ptMTQ4LjUsMTI5LjU2YTIuNTIsMi41MiwwLDAsMC0uMTUtLjM0TDE3My42OSwxMjIuM2E0LDQsMCwwLDAtMy42My0yLjNIODUuOTRhNCw0LDAsMCwwLTMuNjMsMi4zTDQxLjM5LDIwOS40NWEyLjUyLDIuNTIsMCwwLDAtLjE1LjM0QTE2LjE5LDE2LjE5LDAsMCwwLDQxLjYsMjIzLDE2LDE2LDAsMCwwLDU2LDIzMkgyMDBhMTYsMTYsMCwwLDAsMTQuMzktOUExNi4xOSwxNi4xOSwwLDAsMCwyMTQuNzYsMjA5Ljc5WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic67": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSIjMkY3REQxIj48cGF0aCBkPSJNMi41IDlhMTQgMTQgMCAwIDEgMTkgME02IDEzYTkgOSAwIDAgMSAxMiAwTTkuNSAxNi44YTQgNCAwIDAgMSA1IDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzJGN0REMSIgc3Ryb2tlLXdpZHRoPSIyLjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxjaXJjbGUgY3g9IjEyIiBjeT0iMjAiIHI9IjEuNCIvPjwvc3ZnPg==",
 "ic68": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTIwLDU2YTMyLDMyLDAsMSwxLDMyLDMyQTMyLDMyLDAsMCwxLDEyMCw1NlptMTAzLjI4LDc0LjA4YTgsOCwwLDAsMC0xMC42LTRjLS4yNS4xMi0yNi43MSwxMC43Mi03Mi4xOC0yMC4xOS01Mi4yOS0zNS41NC04OC03Ljc3LTg5LjUxLTYuNTdhOCw4LDAsMSwwLDEwLDEyLjQ4Yy4yNi0uMjEsMjUuMTItMTkuNSw2NC4wNywzLjI3LTQuMjUsMTMuMzUtMTIuNzYsMzEuODItMjUuMjUsNDctMTguNTYsMjIuNDgtNDEuMTEsMzIuNTYtNjcsMzBBOCw4LDAsMCwwLDMxLjIsMjA4YTkyLjI5LDkyLjI5LDAsMCwwLDkuMzQuNDdjMjcuMzgsMCw1Mi0xMi4zOCw3MS42My0zNi4xOC41Ny0uNjksMS4xNC0xLjQsMS42OS0yLjFDMTMzLjMxLDE3NS4yOSwxNjgsMTkwLjMsMTY4LDIzMmE4LDgsMCwwLDAsMTYsMGMwLTI0LjY1LTEwLjA4LTQ1LjM1LTI5LjE1LTU5Ljg2YTEwNC4yOSwxMDQuMjksMCwwLDAtMzEuMzEtMTUuODFBMTY5LjMxLDE2OS4zMSwwLDAsMCwxMzksMTI0YzI2LjE0LDE2LjA5LDQ2Ljg0LDIwLDYwLjY5LDIwLDEyLjE4LDAsMTkuMDYtMywxOS42Ny0zLjI4QTgsOCwwLDAsMCwyMjMuMjgsMTMwLjA4WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic69": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzBGOEE4QSIgc3R5bGU9ImNvbG9yOiMwRjhBOEEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTkyLDQ4SDE2OFYyNEEyNCwyNCwwLDAsMCwxNDQsMEgxMTJBMjQsMjQsMCwwLDAsODgsMjRWNDhINjRBMTYsMTYsMCwwLDAsNDgsNjRWMjA4YTE2LDE2LDAsMCwwLDE2LDE2SDgwdjE2YTgsOCwwLDAsMCwxNiwwVjIyNGg2NHYxNmE4LDgsMCwwLDAsMTYsMFYyMjRoMTZhMTYsMTYsMCwwLDAsMTYtMTZWNjRBMTYsMTYsMCwwLDAsMTkyLDQ4Wk05NiwxOTJhOCw4LDAsMCwxLTE2LDBWODBhOCw4LDAsMCwxLDE2LDBabTQwLDBhOCw4LDAsMCwxLTE2LDBWODBhOCw4LDAsMCwxLDE2LDBaTTE1Miw0OEgxMDRWMjRhOCw4LDAsMCwxLDgtOGgzMmE4LDgsMCwwLDEsOCw4Wm0yNCwxNDRhOCw4LDAsMCwxLTE2LDBWODBhOCw4LDAsMCwxLDE2LDBaIj48L3BhdGg+PC9zdmc+",
 "ic70": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ4LDEwMy40N0E4LjE3LDguMTcsMCwwLDAsMjM5LjczLDk2SDIzMmE4LDgsMCwwLDAtLjE4LTEuNjhMMjIxLjE4LDQ0LjY1QTE2LjA4LDE2LjA4LDAsMCwwLDIwNS41MywzMkg1MC40N0ExNi4wOCwxNi4wOCwwLDAsMCwzNC44Miw0NC42NUwyNC4xOCw5NC4zMkE4LDgsMCwwLDAsMjQsOTZIMTYuMjdBOC4xNyw4LjE3LDAsMCwwLDgsMTAzLjQ3LDgsOCwwLDAsMCwxNiwxMTJoOHY4OGExNiwxNiwwLDAsMCwxNiwxNkg2NGExNiwxNiwwLDAsMCwxNi0xNlYxODRoMjBhNCw0LDAsMCwwLDQtNFYxMjguMjdhOC4xNyw4LjE3LDAsMCwxLDcuNDctOC4yNSw4LDgsMCwwLDEsOC41Myw4djUyYTQsNCwwLDAsMCw0LDRoOGE0LDQsMCwwLDAsNC00VjEyOC4yN2E4LjE3LDguMTcsMCwwLDEsNy40Ny04LjI1LDgsOCwwLDAsMSw4LjUzLDh2NTJhNCw0LDAsMCwwLDQsNGgyMHYxNmExNiwxNiwwLDAsMCwxNiwxNmgyNGExNiwxNiwwLDAsMCwxNi0xNlYxMTJoOEE4LDgsMCwwLDAsMjQ4LDEwMy40N1pNNjgsMTQ0YTEyLDEyLDAsMSwxLDEyLTEyQTEyLDEyLDAsMCwxLDY4LDE0NFptMTIwLDBhMTIsMTIsMCwxLDEsMTItMTJBMTIsMTIsMCwwLDEsMTg4LDE0NFpNNDAuMTgsOTYsNTAuNDcsNDhIMjA1LjUzbDEwLjI5LDQ4WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic71": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjA4LDQwSDQ4QTE2LDE2LDAsMCwwLDMyLDU2djU2YzAsNTIuNzIsMjUuNTIsODQuNjcsNDYuOTMsMTAyLjE5LDIzLjA2LDE4Ljg2LDQ2LDI1LjI2LDQ3LDI1LjUzYTgsOCwwLDAsMCw0LjIsMGMxLS4yNywyMy45MS02LjY3LDQ3LTI1LjUzQzE5OC40OCwxOTYuNjcsMjI0LDE2NC43MiwyMjQsMTEyVjU2QTE2LDE2LDAsMCwwLDIwOCw0MFptLTM0LjMyLDY5LjY2LTU2LDU2YTgsOCwwLDAsMS0xMS4zMiwwbC0yNC0yNGE4LDgsMCwwLDEsMTEuMzItMTEuMzJMMTEyLDE0OC42OWw1MC4zNC01MC4zNWE4LDgsMCwwLDEsMTEuMzIsMTEuMzJaIj48L3BhdGg+PC9zdmc+",
 "ic72": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ4LDEwMy40N0E4LjE3LDguMTcsMCwwLDAsMjM5LjczLDk2SDIzMmE4LDgsMCwwLDAtLjE4LTEuNjhMMjIxLjE4LDQ0LjY1QTE2LjA4LDE2LjA4LDAsMCwwLDIwNS41MywzMkg1MC40N0ExNi4wOCwxNi4wOCwwLDAsMCwzNC44Miw0NC42NUwyNC4xOCw5NC4zMkE4LDgsMCwwLDAsMjQsOTZIMTYuMjdBOC4xNyw4LjE3LDAsMCwwLDgsMTAzLjQ3LDgsOCwwLDAsMCwxNiwxMTJoOHY4OGExNiwxNiwwLDAsMCwxNiwxNkg2NGExNiwxNiwwLDAsMCwxNi0xNlYxODRoMjBhNCw0LDAsMCwwLDQtNFYxMjguMjdhOC4xNyw4LjE3LDAsMCwxLDcuNDctOC4yNSw4LDgsMCwwLDEsOC41Myw4djUyYTQsNCwwLDAsMCw0LDRoOGE0LDQsMCwwLDAsNC00VjEyOC4yN2E4LjE3LDguMTcsMCwwLDEsNy40Ny04LjI1LDgsOCwwLDAsMSw4LjUzLDh2NTJhNCw0LDAsMCwwLDQsNGgyMHYxNmExNiwxNiwwLDAsMCwxNiwxNmgyNGExNiwxNiwwLDAsMCwxNi0xNlYxMTJoOEE4LDgsMCwwLDAsMjQ4LDEwMy40N1pNNjgsMTQ0YTEyLDEyLDAsMSwxLDEyLTEyQTEyLDEyLDAsMCwxLDY4LDE0NFptMTIwLDBhMTIsMTIsMCwxLDEsMTItMTJBMTIsMTIsMCwwLDEsMTg4LDE0NFpNNDAuMTgsOTYsNTAuNDcsNDhIMjA1LjUzbDEwLjI5LDQ4WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic73": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMwLjE0LDU4Ljg3QTgsOCwwLDAsMCwyMjQsNTZINjIuNjhMNTYuNiwyMi41N0E4LDgsMCwwLDAsNDguNzMsMTZIMjRhOCw4LDAsMCwwLDAsMTZoMThMNjcuNTYsMTcyLjI5YTI0LDI0LDAsMCwwLDUuMzMsMTEuMjcsMjgsMjgsMCwxLDAsNDQuNCw4LjQ0aDQ1LjQyQTI3Ljc1LDI3Ljc1LDAsMCwwLDE2MCwyMDRhMjgsMjgsMCwxLDAsMjgtMjhIOTEuMTdhOCw4LDAsMCwxLTcuODctNi41N0w4MC4xMywxNTJoMTE2YTI0LDI0LDAsMCwwLDIzLjYxLTE5LjcxbDEyLjE2LTY2Ljg2QTgsOCwwLDAsMCwyMzAuMTQsNTguODdaTTEwNCwyMDRhMTIsMTIsMCwxLDEtMTItMTJBMTIsMTIsMCwwLDEsMTA0LDIwNFptOTYsMGExMiwxMiwwLDEsMS0xMi0xMkExMiwxMiwwLDAsMSwyMDAsMjA0WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic74": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzBGOEE4QSIgc3R5bGU9ImNvbG9yOiMwRjhBOEEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTc2LDE2SDgwQTI0LDI0LDAsMCwwLDU2LDQwVjIxNmEyNCwyNCwwLDAsMCwyNCwyNGg5NmEyNCwyNCwwLDAsMCwyNC0yNFY0MEEyNCwyNCwwLDAsMCwxNzYsMTZaTTgwLDMyaDk2YTgsOCwwLDAsMSw4LDh2OEg3MlY0MEE4LDgsMCwwLDEsODAsMzJabTk2LDE5Mkg4MGE4LDgsMCwwLDEtOC04di04SDE4NHY4QTgsOCwwLDAsMSwxNzYsMjI0WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic75": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzhBNUEzQiIgc3R5bGU9ImNvbG9yOiM4QTVBM0IiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQ4LDY0SDhBOCw4LDAsMCwwLDgsODBoOFYxOTJhOCw4LDAsMCwwLDE2LDBWMTQ0SDIyNHY0OGE4LDgsMCwwLDAsMTYsMFY4MGg4YTgsOCwwLDAsMCwwLTE2Wk04MCwxMTJINTZhOCw4LDAsMCwxLDAtMTZIODBhOCw4LDAsMCwxLDAsMTZabTU2LDhhOCw4LDAsMCwxLTE2LDBWODhhOCw4LDAsMCwxLDE2LDBabTY0LThIMTc2YTgsOCwwLDAsMSwwLTE2aDI0YTgsOCwwLDAsMSwwLDE2WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic76": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDQwVjIyNGE4LDgsMCwwLDEtMTYsMFYxNzZIMTUyYTgsOCwwLDAsMS04LTgsMjY4Ljc1LDI2OC43NSwwLDAsMSw3LjIyLTU2Ljg4YzkuNzgtNDAuNDksMjguMzItNjcuNjMsNTMuNjMtNzguNDdBOCw4LDAsMCwxLDIxNiw0MFptLTk2LjExLTEuMzFhOCw4LDAsMSwwLTE1Ljc4LDIuNjNMMTExLjg5LDg4SDg4VjQwYTgsOCwwLDAsMC0xNiwwVjg4SDQ4LjExbDcuNzgtNDYuNjhhOCw4LDAsMSwwLTE1Ljc4LTIuNjNsLTgsNDhBOC4xNyw4LjE3LDAsMCwwLDMyLDg4YTQ4LjA3LDQ4LjA3LDAsMCwwLDQwLDQ3LjMyVjIyNGE4LDgsMCwwLDAsMTYsMFYxMzUuMzJBNDguMDcsNDguMDcsMCwwLDAsMTI4LDg4YTguMTcsOC4xNywwLDAsMC0uMTEtMS4zMVoiPjwvcGF0aD48L3N2Zz4=",
 "ic77": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDgwSDE5OS40NGE2NCw2NCwwLDAsMS0xMC4xOSw3Ny4yNmMtOC41Miw4LjY5LTE5LjYxLDE2LjkyLTMxLjg1LDI0LjUxYTQsNCwwLDAsMS00LjkxLS41OWwtMzQuODQtMzQuODRhOCw4LDAsMCwwLTExLjQ5LjE4LDguMjMsOC4yMywwLDAsMCwuNDEsMTEuMzhsMjkuODgsMjkuODhhNCw0LDAsMCwxLTEsNi4zOUM5NS43NCwyMTQuNzksNTMsMjI4LjU0LDQ2Ljc4LDIzMC40OGExNiwxNiwwLDAsMS0yMS4yNi0yMS4yNmMyLjczLTguNzEsMjktOTAuMjcsNjQuODYtMTMzLjM1YTQsNCwwLDAsMSw1LjktLjI2bDQyLjA1LDQyLjA2YTgsOCwwLDAsMCwxMS43MS0uNDMsOC4xOSw4LjE5LDAsMCwwLS42LTExLjFMMTA4LjA4LDY0Ljc4YTQsNCwwLDAsMSwuNjMtNi4xOCw2NCw2NCwwLDAsMSw2Ny4yOC0yVjI0YTgsOCwwLDAsMSw4LjU0LThBOC4xOCw4LjE4LDAsMCwxLDE5MiwyNC4yOFY1Mi42OWwyNi4zNC0yNi4zNWE4LDgsMCwwLDEsMTEuMzIsMTEuMzJMMjAzLjMxLDY0aDI4LjQxQTguMTgsOC4xOCwwLDAsMSwyNDAsNzEuNDcsOCw4LDAsMCwxLDIzMiw4MFoiPjwvcGF0aD48L3N2Zz4=",
 "ic78": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDQ4IDQ4IiBmaWxsPSIjQzkzNzJDIj48cGF0aCBkPSJNOCAzMWMwLTEwIDctMTcgMTYtMTcgOCAwIDEzIDUgMTQgMTFsMSA2eiIvPjxwYXRoIGQ9Ik0yNyAyMmM0LTIgNy00IDktOCIgc3Ryb2tlPSIjQzkzNzJDIiBzdHJva2Utd2lkdGg9IjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZmlsbD0ibm9uZSIvPjxjaXJjbGUgY3g9IjM3IiBjeT0iMTAiIHI9IjMiLz48Y2lyY2xlIGN4PSI0MSIgY3k9IjEzIiByPSIzIi8+PHBhdGggZD0iTTE0IDMwYzAtNiA1LTEwIDExLTkgNSAxIDcgNSA2IDkiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cmVjdCB4PSIyIiB5PSIzMyIgd2lkdGg9IjQ0IiBoZWlnaHQ9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTEwIDM5aDI4Yy0yIDMtNSA0LTkgNEgxOWMtNCAwLTctMS05LTR6Ii8+PC9zdmc+",
 "ic79": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEwNEgyMjkuMkwyMDEuNDIsNDEuNUExNiwxNiwwLDAsMCwxODYuOCwzMkg2OS4yYTE2LDE2LDAsMCwwLTE0LjYyLDkuNUwyNi44LDEwNEgxNmE4LDgsMCwwLDAsMCwxNmg4djgwYTE2LDE2LDAsMCwwLDE2LDE2SDY0YTE2LDE2LDAsMCwwLDE2LTE2di04aDk2djhhMTYsMTYsMCwwLDAsMTYsMTZoMjRhMTYsMTYsMCwwLDAsMTYtMTZWMTIwaDhhOCw4LDAsMCwwLDAtMTZaTTgwLDE1Mkg1NmE4LDgsMCwwLDEsMC0xNkg4MGE4LDgsMCwwLDEsMCwxNlptMTIwLDBIMTc2YTgsOCwwLDAsMSwwLTE2aDI0YTgsOCwwLDAsMSwwLDE2Wk00NC4zMSwxMDQsNjkuMiw0OEgxODYuOGwyNC44OSw1NloiPjwvcGF0aD48L3N2Zz4=",
 "ic80": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDk2YTcyLDcyLDAsMCwxLTEwMC45NCw2Nkw3OSwyMjIuMjJjLS4xMi4xNC0uMjYuMjktLjM5LjQyYTMyLDMyLDAsMCwxLTQ1LjI2LTQ1LjI2Yy4xNC0uMTMuMjgtLjI3LjQzLS4zOUw5NCwxMjQuOTRhNzIuMDcsNzIuMDcsMCwwLDEsODMuNTQtOTguNzgsOCw4LDAsMCwxLDMuOTMsMTMuMTlMMTQ0LDgwbDUuNjYsMjYuMzVMMTc2LDExMmw0MC42NS0zNy41MmE4LDgsMCwwLDEsMTMuMTksMy45M0E3Mi42LDcyLjYsMCwwLDEsMjMyLDk2WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic81": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzdBNTVEMSIgc3R5bGU9ImNvbG9yOiM3QTU1RDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDQwSDQwQTE2LDE2LDAsMCwwLDI0LDU2VjIwOGE4LDgsMCwwLDAsMTEuNTgsNy4xNUw2NCwyMDAuOTRsMjguNDIsMTQuMjFhOCw4LDAsMCwwLDcuMTYsMEwxMjgsMjAwLjk0bDI4LjQyLDE0LjIxYTgsOCwwLDAsMCw3LjE2LDBMMTkyLDIwMC45NGwyOC40MiwxNC4yMUE4LDgsMCwwLDAsMjMyLDIwOFY1NkExNiwxNiwwLDAsMCwyMTYsNDBaTTE3NiwxNDRIODBhOCw4LDAsMCwxLDAtMTZoOTZhOCw4LDAsMCwxLDAsMTZabTAtMzJIODBhOCw4LDAsMCwxLDAtMTZoOTZhOCw4LDAsMCwxLDAsMTZaIj48L3BhdGg+PC9zdmc+",
 "ic82": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTc0LDQ3Ljc1YTI1NC4xOSwyNTQuMTksMCwwLDAtNDEuNDUtMzguMyw4LDgsMCwwLDAtOS4xOCwwQTI1NC4xOSwyNTQuMTksMCwwLDAsODIsNDcuNzVDNTQuNTEsNzkuMzIsNDAsMTEyLjYsNDAsMTQ0YTg4LDg4LDAsMCwwLDE3NiwwQzIxNiwxMTIuNiwyMDEuNDksNzkuMzIsMTc0LDQ3Ljc1Wm05Ljg1LDEwNS41OWE1Ny42LDU3LjYsMCwwLDEtNDYuNTYsNDYuNTVBOC43NSw4Ljc1LDAsMCwxLDEzNiwyMDBhOCw4LDAsMCwxLTEuMzItMTUuODljMTYuNTctMi43OSwzMC42My0xNi44NSwzMy40NC0zMy40NWE4LDgsMCwwLDEsMTUuNzgsMi42OFoiPjwvcGF0aD48L3N2Zz4=",
 "ic83": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTczLjc5LDUxLjQ4YTIyMS4yNSwyMjEuMjUsMCwwLDAtNDEuNjctMzQuMzQsOCw4LDAsMCwwLTguMjQsMEEyMjEuMjUsMjIxLjI1LDAsMCwwLDgyLjIxLDUxLjQ4QzU0LjU5LDgwLjQ4LDQwLDExMi40Nyw0MCwxNDRhODgsODgsMCwwLDAsMTc2LDBDMjE2LDExMi40NywyMDEuNDEsODAuNDgsMTczLjc5LDUxLjQ4Wk05NiwxODRjMC0yNy42NywyMi41My00Ny4yOCwzMi01NC4zLDkuNDgsNywzMiwyNi42MywzMiw1NC4zYTMyLDMyLDAsMCwxLTY0LDBaIj48L3BhdGg+PC9zdmc+",
 "ic84": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LjQzLDM5LjZhNTMuMjcsNTMuMjcsMCwwLDAtNzUuMzMsMEwzOS42LDE0MS4wOWE1My4yNiw1My4yNiwwLDAsMCw3NS4zMiw3NS4zMUwyMTYuNDMsMTE0LjkxQTUzLjMyLDUzLjMyLDAsMCwwLDIxNi40MywzOS42Wm0tMTEuMzIsNjQtNTAuNzUsNTAuNzQtNTIuNjktNTIuNjgsNTAuNzUtNTAuNzVhMzcuMjYsMzcuMjYsMCwwLDEsNTIuNjksNTIuNjlaTTE4OS42OCw4Mi4zNGE4LDgsMCwwLDEsMCwxMS4zMmwtMjQsMjRhOCw4LDAsMSwxLTExLjMxLTExLjMybDI0LTI0QTgsOCwwLDAsMSwxODkuNjgsODIuMzRaIj48L3BhdGg+PC9zdmc+",
 "ic85": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzdBNTVEMSIgc3R5bGU9ImNvbG9yOiM3QTU1RDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTc2LDIwNy4yNGExMTksMTE5LDAsMCwwLDE2LTcuNzNWMjQwYTgsOCwwLDAsMS0xNiwwWm0xMS43Ni04OC40My01Ni0yOS44N2E4LDgsMCwwLDAtNy41MiwxNC4xMkwxNzEsMTI4bDE3LTkuMDZabTY0LTI5Ljg3LTEyMC02NGE4LDgsMCwwLDAtNy41MiwwbC0xMjAsNjRhOCw4LDAsMCwwLDAsMTQuMTJMMzIsMTE3Ljg3djQ4LjQyYTE1LjkxLDE1LjkxLDAsMCwwLDQuMDYsMTAuNjVDNDkuMTYsMTkxLjUzLDc4LjUxLDIxNiwxMjgsMjE2YTEzMCwxMzAsMCwwLDAsNDgtOC43NlYxMzAuNjdMMTcxLDEyOGwtNDMsMjIuOTNMNDMuODMsMTA2bDAsMEwyNSw5NiwxMjgsNDEuMDcsMjMxLDk2bC0xOC43OCwxMC0uMDYsMEwxODgsMTE4Ljk0YTgsOCwwLDAsMSw0LDYuOTN2NzMuNjRhMTE1LjYzLDExNS42MywwLDAsMCwyNy45NC0yMi41N0ExNS45MSwxNS45MSwwLDAsMCwyMjQsMTY2LjI5VjExNy44N2wyNy43Ni0xNC44MWE4LDgsMCwwLDAsMC0xNC4xMloiPjwvcGF0aD48L3N2Zz4=",
 "ic86": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDQ4IDQ4IiBmaWxsPSIjN0E1NUQxIj48cGF0aCBkPSJNMTYgMTd2LTRhOCA4IDAgMCAxIDE2IDB2NCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjN0E1NUQxIiBzdHJva2Utd2lkdGg9IjMuNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTkgMTVoMzBsMyAyNmE0IDQgMCAwIDEtNCA0LjVIMTBhNCA0IDAgMCAxLTQtNC41eiIvPjxnIGZpbGw9IiNmZmYiPjxjaXJjbGUgY3g9IjE2IiBjeT0iMjEiIHI9IjIuNCIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMjEiIHI9IjIuNCIvPjwvZz48cGF0aCBkPSJNMTYgMjJjMCAxMyAxNiAxMyAxNiAwIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMi42IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
 "ic87": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEzNnYzMmE4LDgsMCwwLDEtOCw4LDcuNjEsNy42MSwwLDAsMS0xLjU3LS4xNkwxNTYsMTYxdjIzLjczbDE3LjY2LDE3LjY1QTgsOCwwLDAsMSwxNzYsMjA4djI0YTgsOCwwLDAsMS0xMSw3LjQzbC0zNy0xNC44MUw5MSwyMzkuNDNBOCw4LDAsMCwxLDgwLDIzMlYyMDhhOCw4LDAsMCwxLDIuMzQtNS42NkwxMDAsMTg0LjY5VjE2MUwyNS41NywxNzUuODRBNy42MSw3LjYxLDAsMCwxLDI0LDE3NmE4LDgsMCwwLDEtOC04VjEzNmE4LDgsMCwwLDEsNC40Mi03LjE2TDEwMCw4OS4wNlY0NGEyOCwyOCwwLDAsMSw1NiwwVjg5LjA2bDc5LjU4LDM5Ljc4QTgsOCwwLDAsMSwyNDAsMTM2WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic88": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMwLjMzLDE0MS4wNmEyNC4zNCwyNC4zNCwwLDAsMC0xOC42MS00Ljc3QzIzMC41LDExNy4zMywyNDAsOTguNDgsMjQwLDgwYzAtMjYuNDctMjEuMjktNDgtNDcuNDYtNDhBNDcuNTgsNDcuNTgsMCwwLDAsMTU2LDQ4Ljc1LDQ3LjU4LDQ3LjU4LDAsMCwwLDExOS40NiwzMkM5My4yOSwzMiw3Miw1My41Myw3Miw4MGMwLDExLDMuMjQsMjEuNjksMTAuMDYsMzNhMzEuODcsMzEuODcsMCwwLDAtMTQuNzUsOC40TDQ0LjY5LDE0NEgxNkExNiwxNiwwLDAsMCwwLDE2MHY0MGExNiwxNiwwLDAsMCwxNiwxNkgxMjBhNy45Myw3LjkzLDAsMCwwLDEuOTQtLjI0bDY0LTE2YTYuOTQsNi45NCwwLDAsMCwxLjE5LS40TDIyNiwxODIuODJsLjQ0LS4yYTI0LjYsMjQuNiwwLDAsMCwzLjkzLTQxLjU2Wm0tMTAuOSwyNy4xNS0zOCwxNi4xOEwxMTksMjAwSDU2VjE1NS4zMWwyMi42My0yMi42MkExNS44NiwxNS44NiwwLDAsMSw4OS45NCwxMjhIMTQwYTEyLDEyLDAsMCwxLDAsMjRIMTEyYTgsOCwwLDAsMCwwLDE2aDMyYTguMzIsOC4zMiwwLDAsMCwxLjc5LS4ybDY3LTE1LjQxLjMxLS4wOGE4LjYsOC42LDAsMCwxLDYuMywxNS45WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic89": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTg0LDg5LjU3Vjg0YzAtMjUuMDgtMzcuODMtNDQtODgtNDRTOCw1OC45Miw4LDg0djQwYzAsMjAuODksMjYuMjUsMzcuNDksNjQsNDIuNDZWMTcyYzAsMjUuMDgsMzcuODMsNDQsODgsNDRzODgtMTguOTIsODgtNDRWMTMyQzI0OCwxMTEuMywyMjIuNTgsOTQuNjgsMTg0LDg5LjU3Wk01NiwxNDYuODdDMzYuNDEsMTQxLjQsMjQsMTMyLjM5LDI0LDEyNFYxMDkuOTNjOC4xNiw1Ljc4LDE5LjA5LDEwLjQ0LDMyLDEzLjU3Wm04MC0yMy4zN2MxMi45MS0zLjEzLDIzLjg0LTcuNzksMzItMTMuNTdWMTI0YzAsOC4zOS0xMi40MSwxNy40LTMyLDIyLjg3Wm0tMTYsNzEuMzdDMTAwLjQxLDE4OS40LDg4LDE4MC4zOSw4OCwxNzJ2LTQuMTdjMi42My4xLDUuMjkuMTcsOCwuMTcsMy44OCwwLDcuNjctLjEzLDExLjM5LS4zNUExMjEuOTIsMTIxLjkyLDAsMCwwLDEyMCwxNzEuNDFabTAtNDQuNjJBMTYzLDE2MywwLDAsMSw5NiwxNTJhMTYzLDE2MywwLDAsMS0yNC0xLjc1VjEyNi40NkExODMuNzQsMTgzLjc0LDAsMCwwLDk2LDEyOGExODMuNzQsMTgzLjc0LDAsMCwwLDI0LTEuNTRabTY0LDQ4YTE2NS40NSwxNjUuNDUsMCwwLDEtNDgsMFYxNzQuNGExNzkuNDgsMTc5LjQ4LDAsMCwwLDI0LDEuNiwxODMuNzQsMTgzLjc0LDAsMCwwLDI0LTEuNTRaTTIzMiwxNzJjMCw4LjM5LTEyLjQxLDE3LjQtMzIsMjIuODdWMTcxLjVjMTIuOTEtMy4xMywyMy44NC03Ljc5LDMyLTEzLjU3WiI+PC9wYXRoPjwvc3ZnPg==",
 "ic90": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTI4LDI0QTEwNCwxMDQsMCwxLDAsMjMyLDEyOCwxMDQuMTMsMTA0LjEzLDAsMCwwLDEyOCwyNFpNODQsMTQwYTEyLDEyLDAsMSwxLDEyLTEyQTEyLDEyLDAsMCwxLDg0LDE0MFptNDQsMGExMiwxMiwwLDEsMSwxMi0xMkExMiwxMiwwLDAsMSwxMjgsMTQwWm00NCwwYTEyLDEyLDAsMSwxLDEyLTEyQTEyLDEyLDAsMCwxLDE3MiwxNDBaIj48L3BhdGg+PC9zdmc+"
};
const EMOJI_ICONS = {
 "🍽️": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0U4NzAxQSIgc3R5bGU9ImNvbG9yOiNFODcwMUEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDQwVjIyNGE4LDgsMCwwLDEtMTYsMFYxNzZIMTUyYTgsOCwwLDAsMS04LTgsMjY4Ljc1LDI2OC43NSwwLDAsMSw3LjIyLTU2Ljg4YzkuNzgtNDAuNDksMjguMzItNjcuNjMsNTMuNjMtNzguNDdBOCw4LDAsMCwxLDIxNiw0MFptLTk2LjExLTEuMzFhOCw4LDAsMSwwLTE1Ljc4LDIuNjNMMTExLjg5LDg4SDg4VjQwYTgsOCwwLDAsMC0xNiwwVjg4SDQ4LjExbDcuNzgtNDYuNjhhOCw4LDAsMSwwLTE1Ljc4LTIuNjNsLTgsNDhBOC4xNyw4LjE3LDAsMCwwLDMyLDg4YTQ4LjA3LDQ4LjA3LDAsMCwwLDQwLDQ3LjMyVjIyNGE4LDgsMCwwLDAsMTYsMFYxMzUuMzJBNDguMDcsNDguMDcsMCwwLDAsMTI4LDg4YTguMTcsOC4xNywwLDAsMC0uMTEtMS4zMVoiPjwvcGF0aD48L3N2Zz4=",
 "🚗": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEwNEgyMjkuMkwyMDEuNDIsNDEuNUExNiwxNiwwLDAsMCwxODYuOCwzMkg2OS4yYTE2LDE2LDAsMCwwLTE0LjYyLDkuNUwyNi44LDEwNEgxNmE4LDgsMCwwLDAsMCwxNmg4djgwYTE2LDE2LDAsMCwwLDE2LDE2SDY0YTE2LDE2LDAsMCwwLDE2LTE2di04aDk2djhhMTYsMTYsMCwwLDAsMTYsMTZoMjRhMTYsMTYsMCwwLDAsMTYtMTZWMTIwaDhhOCw4LDAsMCwwLDAtMTZaTTgwLDE1Mkg1NmE4LDgsMCwwLDEsMC0xNkg4MGE4LDgsMCwwLDEsMCwxNlptMTIwLDBIMTc2YTgsOCwwLDAsMSwwLTE2aDI0YTgsOCwwLDAsMSwwLDE2Wk00NC4zMSwxMDQsNjkuMiw0OEgxODYuOGwyNC44OSw1NloiPjwvcGF0aD48L3N2Zz4=",
 "🏠": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzdBNTVEMSIgc3R5bGU9ImNvbG9yOiM3QTU1RDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LDQwSDQwQTE2LDE2LDAsMCwwLDI0LDU2VjIwOGE4LDgsMCwwLDAsMTEuNTgsNy4xNUw2NCwyMDAuOTRsMjguNDIsMTQuMjFhOCw4LDAsMCwwLDcuMTYsMEwxMjgsMjAwLjk0bDI4LjQyLDE0LjIxYTgsOCwwLDAsMCw3LjE2LDBMMTkyLDIwMC45NGwyOC40MiwxNC4yMUE4LDgsMCwwLDAsMjMyLDIwOFY1NkExNiwxNiwwLDAsMCwyMTYsNDBaTTE3NiwxNDRIODBhOCw4LDAsMCwxLDAtMTZoOTZhOCw4LDAsMCwxLDAsMTZabTAtMzJIODBhOCw4LDAsMCwxLDAtMTZoOTZhOCw4LDAsMCwxLDAsMTZaIj48L3BhdGg+PC9zdmc+",
 "🛒": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJFOUU2MiIgc3R5bGU9ImNvbG9yOiMyRTlFNjIiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDgwSDE5OS40NGE2NCw2NCwwLDAsMS0xMC4xOSw3Ny4yNmMtOC41Miw4LjY5LTE5LjYxLDE2LjkyLTMxLjg1LDI0LjUxYTQsNCwwLDAsMS00LjkxLS41OWwtMzQuODQtMzQuODRhOCw4LDAsMCwwLTExLjQ5LjE4LDguMjMsOC4yMywwLDAsMCwuNDEsMTEuMzhsMjkuODgsMjkuODhhNCw0LDAsMCwxLTEsNi4zOUM5NS43NCwyMTQuNzksNTMsMjI4LjU0LDQ2Ljc4LDIzMC40OGExNiwxNiwwLDAsMS0yMS4yNi0yMS4yNmMyLjczLTguNzEsMjktOTAuMjcsNjQuODYtMTMzLjM1YTQsNCwwLDAsMSw1LjktLjI2bDQyLjA1LDQyLjA2YTgsOCwwLDAsMCwxMS43MS0uNDMsOC4xOSw4LjE5LDAsMCwwLS42LTExLjFMMTA4LjA4LDY0Ljc4YTQsNCwwLDAsMSwuNjMtNi4xOCw2NCw2NCwwLDAsMSw2Ny4yOC0yVjI0YTgsOCwwLDAsMSw4LjU0LThBOC4xOCw4LjE4LDAsMCwxLDE5MiwyNC4yOFY1Mi42OWwyNi4zNC0yNi4zNWE4LDgsMCwwLDEsMTEuMzIsMTEuMzJMMjAzLjMxLDY0aDI4LjQxQTguMTgsOC4xOCwwLDAsMSwyNDAsNzEuNDcsOCw4LDAsMCwxLDIzMiw4MFoiPjwvcGF0aD48L3N2Zz4=",
 "🍗": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDQ4IDQ4IiBmaWxsPSIjQzkzNzJDIj48cGF0aCBkPSJNOCAzMWMwLTEwIDctMTcgMTYtMTcgOCAwIDEzIDUgMTQgMTFsMSA2eiIvPjxwYXRoIGQ9Ik0yNyAyMmM0LTIgNy00IDktOCIgc3Ryb2tlPSIjQzkzNzJDIiBzdHJva2Utd2lkdGg9IjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZmlsbD0ibm9uZSIvPjxjaXJjbGUgY3g9IjM3IiBjeT0iMTAiIHI9IjMiLz48Y2lyY2xlIGN4PSI0MSIgY3k9IjEzIiByPSIzIi8+PHBhdGggZD0iTTE0IDMwYzAtNiA1LTEwIDExLTkgNSAxIDcgNSA2IDkiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cmVjdCB4PSIyIiB5PSIzMyIgd2lkdGg9IjQ0IiBoZWlnaHQ9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTEwIDM5aDI4Yy0yIDMtNSA0LTkgNEgxOWMtNCAwLTctMS05LTR6Ii8+PC9zdmc+",
 "💊": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjE2LjQzLDM5LjZhNTMuMjcsNTMuMjcsMCwwLDAtNzUuMzMsMEwzOS42LDE0MS4wOWE1My4yNiw1My4yNiwwLDAsMCw3NS4zMiw3NS4zMUwyMTYuNDMsMTE0LjkxQTUzLjMyLDUzLjMyLDAsMCwwLDIxNi40MywzOS42Wm0tMTEuMzIsNjQtNTAuNzUsNTAuNzQtNTIuNjktNTIuNjgsNTAuNzUtNTAuNzVhMzcuMjYsMzcuMjYsMCwwLDEsNTIuNjksNTIuNjlaTTE4OS42OCw4Mi4zNGE4LDgsMCwwLDEsMCwxMS4zMmwtMjQsMjRhOCw4LDAsMSwxLTExLjMxLTExLjMybDI0LTI0QTgsOCwwLDAsMSwxODkuNjgsODIuMzRaIj48L3BhdGg+PC9zdmc+",
 "🎉": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzBGOEE4QSIgc3R5bGU9ImNvbG9yOiMwRjhBOEEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTExLjQ5LDUyLjYzYTE1LjgsMTUuOCwwLDAsMC0yNiw1Ljc3TDMzLDIwMi43OEExNS44MywxNS44MywwLDAsMCw0Ny43NiwyMjRhMTYsMTYsMCwwLDAsNS40Ni0xbDE0NC4zNy01Mi41YTE1LjgsMTUuOCwwLDAsMCw1Ljc4LTI2Wk02NS4xNCwxNjEuMTNsMTkuMi01Mi43OSw2My4zMiw2My4zMi01Mi44LDE5LjJaTTE2MCw3MmEzNy44LDM3LjgsMCwwLDEsMy44NC0xNS41OEMxNjkuMTQsNDUuODMsMTc5LjE0LDQwLDE5Miw0MGM2LjcsMCwxMS0yLjI5LDEzLjY1LTcuMjFBMjIsMjIsMCwwLDAsMjA4LDIzLjk0LDgsOCwwLDAsMSwyMjQsMjRjMCwxMi44Ni04LjUyLDMyLTMyLDMyLTYuNywwLTExLDIuMjktMTMuNjUsNy4yMUEyMiwyMiwwLDAsMCwxNzYsNzIuMDYsOCw4LDAsMCwxLDE2MCw3MlpNMTM2LDQwVjE2YTgsOCwwLDAsMSwxNiwwVjQwYTgsOCwwLDAsMS0xNiwwWm0xMDEuNjYsODIuMzRhOCw4LDAsMSwxLTExLjMyLDExLjMxbC0xNi0xNmE4LDgsMCwwLDEsMTEuMzItMTEuMzJabTQuODctNDIuNzUtMjQsOGE4LDgsMCwwLDEtNS4wNi0xNS4xOGwyNC04YTgsOCwwLDAsMSw1LjA2LDE1LjE4WiI+PC9wYXRoPjwvc3ZnPg==",
 "📚": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzdBNTVEMSIgc3R5bGU9ImNvbG9yOiM3QTU1RDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTc2LDIwNy4yNGExMTksMTE5LDAsMCwwLDE2LTcuNzNWMjQwYTgsOCwwLDAsMS0xNiwwWm0xMS43Ni04OC40My01Ni0yOS44N2E4LDgsMCwwLDAtNy41MiwxNC4xMkwxNzEsMTI4bDE3LTkuMDZabTY0LTI5Ljg3LTEyMC02NGE4LDgsMCwwLDAtNy41MiwwbC0xMjAsNjRhOCw4LDAsMCwwLDAsMTQuMTJMMzIsMTE3Ljg3djQ4LjQyYTE1LjkxLDE1LjkxLDAsMCwwLDQuMDYsMTAuNjVDNDkuMTYsMTkxLjUzLDc4LjUxLDIxNiwxMjgsMjE2YTEzMCwxMzAsMCwwLDAsNDgtOC43NlYxMzAuNjdMMTcxLDEyOGwtNDMsMjIuOTNMNDMuODMsMTA2bDAsMEwyNSw5NiwxMjgsNDEuMDcsMjMxLDk2bC0xOC43OCwxMC0uMDYsMEwxODgsMTE4Ljk0YTgsOCwwLDAsMSw0LDYuOTN2NzMuNjRhMTE1LjYzLDExNS42MywwLDAsMCwyNy45NC0yMi41N0ExNS45MSwxNS45MSwwLDAsMCwyMjQsMTY2LjI5VjExNy44N2wyNy43Ni0xNC44MWE4LDgsMCwwLDAsMC0xNC4xMloiPjwvcGF0aD48L3N2Zz4=",
 "🛍️": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5NiIgaGVpZ2h0PSI5NiIgdmlld0JveD0iMCAwIDQ4IDQ4IiBmaWxsPSIjN0E1NUQxIj48cGF0aCBkPSJNMTYgMTd2LTRhOCA4IDAgMCAxIDE2IDB2NCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjN0E1NUQxIiBzdHJva2Utd2lkdGg9IjMuNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTkgMTVoMzBsMyAyNmE0IDQgMCAwIDEtNCA0LjVIMTBhNCA0IDAgMCAxLTQtNC41eiIvPjxnIGZpbGw9IiNmZmYiPjxjaXJjbGUgY3g9IjE2IiBjeT0iMjEiIHI9IjIuNCIvPjxjaXJjbGUgY3g9IjMyIiBjeT0iMjEiIHI9IjIuNCIvPjwvZz48cGF0aCBkPSJNMTYgMjJjMCAxMyAxNiAxMyAxNiAwIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMi42IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
 "▦": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTIwLDU2djQ4YTE2LDE2LDAsMCwxLTE2LDE2SDU2YTE2LDE2LDAsMCwxLTE2LTE2VjU2QTE2LDE2LDAsMCwxLDU2LDQwaDQ4QTE2LDE2LDAsMCwxLDEyMCw1NlptODAtMTZIMTUyYTE2LDE2LDAsMCwwLTE2LDE2djQ4YTE2LDE2LDAsMCwwLDE2LDE2aDQ4YTE2LDE2LDAsMCwwLDE2LTE2VjU2QTE2LDE2LDAsMCwwLDIwMCw0MFptLTk2LDk2SDU2YTE2LDE2LDAsMCwwLTE2LDE2djQ4YTE2LDE2LDAsMCwwLDE2LDE2aDQ4YTE2LDE2LDAsMCwwLDE2LTE2VjE1MkExNiwxNiwwLDAsMCwxMDQsMTM2Wm05NiwwSDE1MmExNiwxNiwwLDAsMC0xNiwxNnY0OGExNiwxNiwwLDAsMCwxNiwxNmg0OGExNiwxNiwwLDAsMCwxNi0xNlYxNTJBMTYsMTYsMCwwLDAsMjAwLDEzNloiPjwvcGF0aD48L3N2Zz4=",
 "⛽": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5MzcyQyIgc3R5bGU9ImNvbG9yOiNDOTM3MkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQxLDY5LjY2LDIyMS42Niw1MC4zNGE4LDgsMCwwLDAtMTEuMzIsMTEuMzJMMjI5LjY2LDgxQTgsOCwwLDAsMSwyMzIsODYuNjNWMTY4YTgsOCwwLDAsMS0xNiwwVjEyOGEyNCwyNCwwLDAsMC0yNC0yNEgxNzZWNTZhMjQsMjQsMCwwLDAtMjQtMjRINzJBMjQsMjQsMCwwLDAsNDgsNTZWMjA4SDMyYTgsOCwwLDAsMCwwLDE2SDE5MmE4LDgsMCwwLDAsMC0xNkgxNzZWMTIwaDE2YTgsOCwwLDAsMSw4LDh2NDBhMjQsMjQsMCwwLDAsNDgsMFY4Ni42M0EyMy44NSwyMy44NSwwLDAsMCwyNDEsNjkuNjZaTTE0NCwxMjBIODBhOCw4LDAsMCwxLDAtMTZoNjRhOCw4LDAsMCwxLDAsMTZaIj48L3BhdGg+PC9zdmc+",
 "🚙": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDEwNEgyMjkuMkwyMDEuNDIsNDEuNUExNiwxNiwwLDAsMCwxODYuOCwzMkg2OS4yYTE2LDE2LDAsMCwwLTE0LjYyLDkuNUwyNi44LDEwNEgxNmE4LDgsMCwwLDAsMCwxNmg4djgwYTE2LDE2LDAsMCwwLDE2LDE2SDY0YTE2LDE2LDAsMCwwLDE2LTE2di04aDk2djhhMTYsMTYsMCwwLDAsMTYsMTZoMjRhMTYsMTYsMCwwLDAsMTYtMTZWMTIwaDhhOCw4LDAsMCwwLDAtMTZaTTgwLDE1Mkg1NmE4LDgsMCwwLDEsMC0xNkg4MGE4LDgsMCwwLDEsMCwxNlptMTIwLDBIMTc2YTgsOCwwLDAsMSwwLTE2aDI0YTgsOCwwLDAsMSwwLDE2Wk00NC4zMSwxMDQsNjkuMiw0OEgxODYuOGwyNC44OSw1NloiPjwvcGF0aD48L3N2Zz4=",
 "🔧": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzhBNUEzQiIgc3R5bGU9ImNvbG9yOiM4QTVBM0IiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjMyLDk2YTcyLDcyLDAsMCwxLTEwMC45NCw2Nkw3OSwyMjIuMjJjLS4xMi4xNC0uMjYuMjktLjM5LjQyYTMyLDMyLDAsMCwxLTQ1LjI2LTQ1LjI2Yy4xNC0uMTMuMjgtLjI3LjQzLS4zOUw5NCwxMjQuOTRhNzIuMDcsNzIuMDcsMCwwLDEsODMuNTQtOTguNzgsOCw4LDAsMCwxLDMuOTMsMTMuMTlMMTQ0LDgwbDUuNjYsMjYuMzVMMTc2LDExMmw0MC42NS0zNy41MmE4LDgsMCwwLDEsMTMuMTksMy45M0E3Mi42LDcyLjYsMCwwLDEsMjMyLDk2WiI+PC9wYXRoPjwvc3ZnPg==",
 "🩺": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0Q2MzM2QyIgc3R5bGU9ImNvbG9yOiNENjMzNkMiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQwLDE2MGEzMiwzMiwwLDEsMC0zOS45MywzMSw4LDgsMCwwLDAtLjA3LDEsMzIsMzIsMCwwLDEtMzIsMzJIMTQ0YTMyLDMyLDAsMCwxLTMyLTMyVjE1MS40OGMzMS40Ny00LDU2LTMxLjQ3LDU2LTY0LjMxVjQwYTgsOCwwLDAsMC04LThIMTM2YTgsOCwwLDAsMCwwLDE2aDE2Vjg3LjE3YzAsMjYuNTgtMjEuMjUsNDguNDktNDcuMzYsNDguODNBNDgsNDgsMCwwLDEsNTYsODhWNDhINzJhOCw4LDAsMCwwLDAtMTZINDhhOCw4LDAsMCwwLTgsOFY4OGE2NCw2NCwwLDAsMCw1Niw2My40OVYxOTJhNDguMDUsNDguMDUsMCwwLDAsNDgsNDhoMjRhNDguMDUsNDguMDUsMCwwLDAsNDgtNDgsOCw4LDAsMCwwLS4wNy0xQTMyLDMyLDAsMCwwLDI0MCwxNjBabS0zMiw4YTgsOCwwLDEsMSw4LThBOCw4LDAsMCwxLDIwOCwxNjhaIj48L3BhdGg+PC9zdmc+",
 "🍔": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzUuNTgsOTguMDZhMTYsMTYsMCwwLDEtMy4yMy0xMy40NEMzOS43OCw0OS41LDgwLDI0LDEyOCwyNHM4OC4yMiwyNS41LDk1LjY1LDYwLjYyQTE2LDE2LDAsMCwxLDIwNy45MywxMDRINDguMDdBMTYsMTYsMCwwLDEsMzUuNTgsOTguMDZabTE5My42OCw1NC40Mi00MS4xMywxNUwxNTEsMTUyLjU3YTgsOCwwLDAsMC01Ljk0LDBsLTM3LDE0LjgxTDcxLDE1Mi41N2E4LDgsMCwwLDAtNS43LS4wOWwtNDQsMTZhOCw4LDAsMCwwLDUuNDcsMTVMNDAsMTc4LjY5VjE4NGE0MCw0MCwwLDAsMCw0MCw0MGg5NmE0MCw0MCwwLDAsMCw0MC00MHYtOS42N2wxOC43My02LjgxYTgsOCwwLDEsMC01LjQ3LTE1Wk0yNCwxMzZIMjMyYTgsOCwwLDAsMCwwLTE2SDI0YTgsOCwwLDAsMCwwLDE2WiI+PC9wYXRoPjwvc3ZnPg==",
 "🖊️": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzJGN0REMSIgc3R5bGU9ImNvbG9yOiMyRjdERDEiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjI3LjMyLDczLjM3LDE4Mi42MywyOC42OWExNiwxNiwwLDAsMC0yMi42MywwTDM2LjY5LDE1MkExNS44NiwxNS44NiwwLDAsMCwzMiwxNjMuMzFWMjA4YTE2LDE2LDAsMCwwLDE2LDE2SDkyLjY5QTE1Ljg2LDE1Ljg2LDAsMCwwLDEwNCwyMTkuMzFsODMuNjctODMuNjYsMy40OCwxMy45LTM2LjgsMzYuNzlhOCw4LDAsMCwwLDExLjMxLDExLjMybDQwLTQwYTgsOCwwLDAsMCwyLjExLTcuNmwtNi45LTI3LjYxTDIyNy4zMiw5NkExNiwxNiwwLDAsMCwyMjcuMzIsNzMuMzdaTTE5MiwxMDguNjksMTQ3LjMyLDY0bDI0LTI0TDIxNiw4NC42OVoiPjwvcGF0aD48L3N2Zz4=",
 "🪙": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iI0M5OTExRiIgc3R5bGU9ImNvbG9yOiNDOTkxMUYiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMTg0LDg5LjU3Vjg0YzAtMjUuMDgtMzcuODMtNDQtODgtNDRTOCw1OC45Miw4LDg0djQwYzAsMjAuODksMjYuMjUsMzcuNDksNjQsNDIuNDZWMTcyYzAsMjUuMDgsMzcuODMsNDQsODgsNDRzODgtMTguOTIsODgtNDRWMTMyQzI0OCwxMTEuMywyMjIuNTgsOTQuNjgsMTg0LDg5LjU3Wk01NiwxNDYuODdDMzYuNDEsMTQxLjQsMjQsMTMyLjM5LDI0LDEyNFYxMDkuOTNjOC4xNiw1Ljc4LDE5LjA5LDEwLjQ0LDMyLDEzLjU3Wm04MC0yMy4zN2MxMi45MS0zLjEzLDIzLjg0LTcuNzksMzItMTMuNTdWMTI0YzAsOC4zOS0xMi40MSwxNy40LTMyLDIyLjg3Wm0tMTYsNzEuMzdDMTAwLjQxLDE4OS40LDg4LDE4MC4zOSw4OCwxNzJ2LTQuMTdjMi42My4xLDUuMjkuMTcsOCwuMTcsMy44OCwwLDcuNjctLjEzLDExLjM5LS4zNUExMjEuOTIsMTIxLjkyLDAsMCwwLDEyMCwxNzEuNDFabTAtNDQuNjJBMTYzLDE2MywwLDAsMSw5NiwxNTJhMTYzLDE2MywwLDAsMS0yNC0xLjc1VjEyNi40NkExODMuNzQsMTgzLjc0LDAsMCwwLDk2LDEyOGExODMuNzQsMTgzLjc0LDAsMCwwLDI0LTEuNTRabTY0LDQ4YTE2NS40NSwxNjUuNDUsMCwwLDEtNDgsMFYxNzQuNGExNzkuNDgsMTc5LjQ4LDAsMCwwLDI0LDEuNiwxODMuNzQsMTgzLjc0LDAsMCwwLDI0LTEuNTRaTTIzMiwxNzJjMCw4LjM5LTEyLjQxLDE3LjQtMzIsMjIuODdWMTcxLjVjMTIuOTEtMy4xMywyMy44NC03Ljc5LDMyLTEzLjU3WiI+PC9wYXRoPjwvc3ZnPg==",
 "🏷️": "data:image/svg+xml;base64,PHN2ZyBzdHJva2U9ImN1cnJlbnRDb2xvciIgZmlsbD0iY3VycmVudENvbG9yIiBzdHJva2Utd2lkdGg9IjAiIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiBjb2xvcj0iIzU0NkU3QSIgc3R5bGU9ImNvbG9yOiM1NDZFN0EiIGhlaWdodD0iOTYiIHdpZHRoPSI5NiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMjQzLjMxLDEzNiwxNDQsMzYuNjlBMTUuODYsMTUuODYsMCwwLDAsMTMyLjY5LDMySDQwYTgsOCwwLDAsMC04LDh2OTIuNjlBMTUuODYsMTUuODYsMCwwLDAsMzYuNjksMTQ0TDEzNiwyNDMuMzFhMTYsMTYsMCwwLDAsMjIuNjMsMGw4NC42OC04NC42OGExNiwxNiwwLDAsMCwwLTIyLjYzWk04NCw5NkExMiwxMiwwLDEsMSw5Niw4NCwxMiwxMiwwLDAsMSw4NCw5NloiPjwvcGF0aD48L3N2Zz4="
};
