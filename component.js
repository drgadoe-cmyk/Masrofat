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
const LINE_ICON_IDS = /* @__PURE__ */ new Set([
  "food",
  "transport",
  "bills",
  "grocery",
  "meat",
  "health",
  "fun",
  "edu",
  "shopping",
  "car",
  "fuel",
  "maintenance",
  "other"
]);
function CategoryIcon({ id, size = 18, color = "currentColor", strokeWidth = 1.7 }) {
  const p = { fill: "none", stroke: color, strokeWidth, strokeLinecap: "round", strokeLinejoin: "round" };
  const body = (() => {
    switch (id) {
      case "food":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("path", { d: "M6 2v6a2 2 0 0 0 4 0V2" }), /* @__PURE__ */ React.createElement("path", { d: "M8 2v20" }), /* @__PURE__ */ React.createElement("path", { d: "M18 2c-2 0-3 2-3 5s1 4 3 4v11" }));
      case "transport":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "3", y: "6", width: "18", height: "10", rx: "2" }), /* @__PURE__ */ React.createElement("path", { d: "M3 11h18" }), /* @__PURE__ */ React.createElement("circle", { cx: "7.5", cy: "18", r: "1.4" }), /* @__PURE__ */ React.createElement("circle", { cx: "16.5", cy: "18", r: "1.4" }));
      case "bills":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("path", { d: "M4 11 12 4l8 7" }), /* @__PURE__ */ React.createElement("path", { d: "M6 10v9h12v-9" }), /* @__PURE__ */ React.createElement("path", { d: "M10 19v-5h4v5" }));
      case "grocery":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("circle", { cx: "9", cy: "20", r: "1.3" }), /* @__PURE__ */ React.createElement("circle", { cx: "17", cy: "20", r: "1.3" }), /* @__PURE__ */ React.createElement("path", { d: "M3 4h2l2.2 11.6a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L21 8H6" }));
      case "meat":
        return /* @__PURE__ */ React.createElement("path", { d: "M13 4c-3 0-5.5 2.5-6.5 5.5C5.5 12.5 3 14 3 17a3 3 0 0 0 3 3c1.8 0 2.6-1 3.5-2.3C11 19 13 18.5 15 16.5c3-3 5-8 2-11-1-1-2.5-1.5-4-1.5Z" });
      case "health":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("path", { d: "M6.5 17.5a5 5 0 0 1 0-7l4-4a5 5 0 0 1 7 7l-4 4a5 5 0 0 1-7 0Z" }), /* @__PURE__ */ React.createElement("path", { d: "M10 8 16 14" }));
      case "fun":
        return /* @__PURE__ */ React.createElement("path", { d: "M12 2l2.4 6.9L21 11l-6.6 2.1L12 20l-2.4-6.9L3 11l6.6-2.1z" });
      case "edu":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("path", { d: "M4 5c2-1 5-1 8 0v14c-3-1-6-1-8 0V5Z" }), /* @__PURE__ */ React.createElement("path", { d: "M20 5c-2-1-5-1-8 0v14c3-1 6-1 8 0V5Z" }));
      case "shopping":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("path", { d: "M6 8h12l-1 12H7L6 8Z" }), /* @__PURE__ */ React.createElement("path", { d: "M9 8V6a3 3 0 0 1 6 0v2" }));
      case "car":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("path", { d: "M3 16v-3l2-4a2 2 0 0 1 2-1.3h10a2 2 0 0 1 2 1.3l2 4v3" }), /* @__PURE__ */ React.createElement("path", { d: "M3 16h18" }), /* @__PURE__ */ React.createElement("circle", { cx: "7", cy: "17", r: "1.5" }), /* @__PURE__ */ React.createElement("circle", { cx: "17", cy: "17", r: "1.5" }));
      case "fuel":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("path", { d: "M4 21V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v15" }), /* @__PURE__ */ React.createElement("path", { d: "M4 21h9" }), /* @__PURE__ */ React.createElement("path", { d: "M7 6h4" }), /* @__PURE__ */ React.createElement("path", { d: "M13 9h2l2 2v6a1.5 1.5 0 0 0 3 0v-5l-2-2" }));
      case "maintenance":
        return /* @__PURE__ */ React.createElement("path", { d: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2-2 2.6-2.6Z" });
      case "other":
        return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("rect", { x: "4", y: "4", width: "6", height: "6", rx: "1.2" }), /* @__PURE__ */ React.createElement("rect", { x: "14", y: "4", width: "6", height: "6", rx: "1.2" }), /* @__PURE__ */ React.createElement("rect", { x: "4", y: "14", width: "6", height: "6", rx: "1.2" }), /* @__PURE__ */ React.createElement("rect", { x: "14", y: "14", width: "6", height: "6", rx: "1.2" }));
      default:
        return null;
    }
  })();
  if (!body) return null;
  return /* @__PURE__ */ React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", ...p, style: { flexShrink: 0 } }, body);
}
function DonutChart({ data, onSelect, size = 240, innerRadius = 62, outerRadius = 96, gap = 2, children }) {
  const cx = size / 2;
  const cy = size / 2;
  const total = data.reduce((sum, d) => sum + d.total, 0) || 1;
  const toXY = (r, deg) => {
    const rad = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  let angle = 0;
  const slices = data.map((d) => {
    const sweep = d.total / total * 360;
    const start = angle + gap / 2;
    const end = angle + sweep - gap / 2;
    angle += sweep;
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
  if (typeof c.icon === "string" && c.icon.startsWith("img:")) {
    const px = Math.round(size * 1.2);
    const src = ICON_DATA[c.icon.slice(4)];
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
const PICTURE_ICON_CHOICES = Array.from({ length: 75 }, (_, i) => `img:ic${String(i + 1).padStart(2, "0")}`);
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
function IconPickerGrid({ value, onChange, accent, moreLabel, extra }) {
  const emojis = extra && !CUSTOM_ICON_CHOICES.includes(extra) && !String(extra).startsWith("img:") ? [extra, ...CUSTOM_ICON_CHOICES] : CUSTOM_ICON_CHOICES;
  return /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 } }, emojis.map((icon) => /* @__PURE__ */ React.createElement(
    "button",
    {
      type: "button",
      key: icon,
      onClick: () => onChange(icon),
      style: {
        width: 34,
        height: 34,
        borderRadius: 9,
        fontSize: 16,
        cursor: "pointer",
        border: value === icon ? `2px solid ${accent}` : "1px solid #E4E7ED",
        background: value === icon ? `${accent}1a` : "#fff"
      }
    },
    icon
  ))), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 11, color: "#8A93A6", fontWeight: 600, margin: "0 0 6px" } }, moreLabel), /* @__PURE__ */ React.createElement(
    "div",
    {
      style: {
        display: "grid",
        gridTemplateColumns: "repeat(6, 1fr)",
        gap: 6,
        padding: 2,
        marginBottom: 10
      }
    },
    PICTURE_ICON_CHOICES.map((icon) => /* @__PURE__ */ React.createElement(
      "button",
      {
        type: "button",
        key: icon,
        onClick: () => onChange(icon),
        "aria-label": icon,
        style: {
          aspectRatio: "1 / 1",
          borderRadius: 9,
          cursor: "pointer",
          padding: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: value === icon ? `2px solid ${accent}` : "1px solid #E4E7ED",
          background: value === icon ? `${accent}1a` : "#fff"
        }
      },
      /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c: { icon }, size: 22 })
    ))
  ));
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
const APP_VERSION = 78;
const CURRENCIES = [
  { code: "EGP", ar: "\u062C\u0646\u064A\u0647 \u0645\u0635\u0631\u064A", en: "Egyptian Pound" },
  { code: "USD", ar: "\u062F\u0648\u0644\u0627\u0631 \u0623\u0645\u0631\u064A\u0643\u064A", en: "US Dollar" },
  { code: "SAR", ar: "\u0631\u064A\u0627\u0644 \u0633\u0639\u0648\u062F\u064A", en: "Saudi Riyal" },
  { code: "KWD", ar: "\u062F\u064A\u0646\u0627\u0631 \u0643\u0648\u064A\u062A\u064A", en: "Kuwaiti Dinar" },
  { code: "AED", ar: "\u062F\u0631\u0647\u0645 \u0625\u0645\u0627\u0631\u0627\u062A\u064A", en: "UAE Dirham" }
];
const THEME_COLORS = {
  orange: { name: { ar: "داكن فاخر", en: "Luxury Dark" }, from: "#2A2E43", to: "#1C1F30", accent: "#E8701A", soft: "rgba(28,31,48,0.35)", gaugeDark: "#FF8A2A", nav: "#1C1F30" },
  gold: { name: { ar: "أسود وذهبي", en: "Black Gold" }, from: "#2B2925", to: "#141311", accent: "#9C731C", soft: "rgba(20,19,17,0.35)", gaugeDark: "#E8C26A", nav: "#1B1A17" },
  emerald: { name: { ar: "زمردي", en: "Emerald" }, from: "#12453D", to: "#092621", accent: "#0F8A6C", soft: "rgba(9,38,33,0.35)", gaugeDark: "#4FE0B0", nav: "#0C312B" },
  ocean: { name: { ar: "محيطي", en: "Ocean" }, from: "#153A5B", to: "#0A1F35", accent: "#1478B8", soft: "rgba(10,31,53,0.35)", gaugeDark: "#55C7F5", nav: "#0D2842" },
  wine: { name: { ar: "عنابي", en: "Burgundy" }, from: "#531F33", to: "#2D0F1C", accent: "#B83A62", soft: "rgba(45,15,28,0.35)", gaugeDark: "#FF8FAE", nav: "#3A1424" },
  plum: { name: { ar: "ليلكي ليلي", en: "Midnight Plum" }, from: "#38285A", to: "#1D1433", accent: "#7A55D1", soft: "rgba(29,20,51,0.35)", gaugeDark: "#BFA2FF", nav: "#261A42" },
  classic: { name: { ar: "\u0628\u0631\u062A\u0642\u0627\u0644\u064A", en: "Orange" }, from: "#FB8C00", to: "#D84315", accent: "#F4791F", soft: "rgba(244,121,31,0.4)", gaugeDark: "#C1440E" },
  blue: { name: { ar: "\u0623\u0632\u0631\u0642", en: "Blue" }, from: "#3A7BF2", to: "#2159C7", accent: "#2F6FEB", soft: "rgba(47,111,235,0.4)", gaugeDark: "#123E8F" },
  green: { name: { ar: "\u0623\u062E\u0636\u0631", en: "Green" }, from: "#4CAF50", to: "#1B5E20", accent: "#2E9E5B", soft: "rgba(46,158,91,0.4)", gaugeDark: "#0F3D12" },
  gray: { name: { ar: "\u0631\u0635\u0627\u0635\u064A", en: "Gray" }, from: "#78909C", to: "#37474F", accent: "#607D8B", soft: "rgba(96,125,139,0.4)", gaugeDark: "#22292D" },
  purple: { name: { ar: "\u0628\u0646\u0641\u0633\u062C\u064A", en: "Purple" }, from: "#8E5FE8", to: "#5B2C9E", accent: "#7C4DDC", soft: "rgba(124,77,220,0.4)", gaugeDark: "#4A1F7A" }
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
    home: "\u0627\u0644\u0635\u0641\u062D\u0629 \u0627\u0644\u0631\u0626\u064A\u0633\u064A\u0629",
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
  const theme = THEME_COLORS[themeColor];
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
  function moveCategory(id, dir) {
    const ids = visibleCategories.map((c) => c.id);
    const i = ids.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    persistCategoryOrder(ids);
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
  function renderMore() {
    if (!showMore) return null;
    const now = reportData(0), prev = reportData(-1);
    return React.createElement(window.MasroufatMore, { alerts: dueAlerts(), dot: redDot(), markSeen: (a) => saveExtra({ ...extra, seen: [...(extra.seen || []), ...a].slice(-60) }), ar: isRtl, theme, currency, data: extra, save: saveExtra, togglePay, balance, days: daysRemaining, today: todayStr(), period: { start: now.range.slice(0, 10) }, prevStart: prev.range.slice(0, 10), now, prev, onClose: () => setShowMore(false) });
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
          h("button", { onClick: () => setShowToday(false), "aria-label": isRtl ? "إغلاق" : "Close", style: { width: 34, height: 34, borderRadius: 12, border: "none", background: "#F3F5F9", color: "#1F2233", fontSize: 16, fontWeight: 700, padding: 0 } }, "\u2715"),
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
      h("button", { onClick: () => { window.MasroufatReport(d); done(); }, style: { border: "none", borderRadius: 10, padding: "8px 12px", background: "#E8701A", color: "#fff", fontWeight: 800 } }, "PDF"),
      h("button", { onClick: done, "aria-label": isRtl ? "إغلاق" : "Close", style: { border: "none", background: "none", color: "#fff", fontSize: 16 } }, "\u2715"));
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
      React.createElement("circle", { cx: 12, cy: 14, r: 1.4, fill: "#E8701A" }))), /* @__PURE__ */ React.createElement(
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
  React.createElement("button", { onClick: () => setShowMenu(false), "aria-label": isRtl ? "إغلاق" : "Close", style: { width: 34, height: 34, borderRadius: 12, border: "none", cursor: "pointer", fontSize: 16, fontWeight: 700, padding: 0, flexShrink: 0, background: "rgba(255,255,255,0.14)", color: "#fff" } }, "\u2715"),
  React.createElement("div", { dir: isRtl ? "rtl" : "ltr", style: { flex: 1, textAlign: "start" } },
    React.createElement("div", { style: { fontSize: 18, fontWeight: 800 } }, t.settings),
    React.createElement("div", { style: { fontSize: 12, color: theme.gaugeDark, fontWeight: 700 } }, (isRtl ? "آخر نسخة احتياطية: " : "Last backup: ") + (lastBackup || (isRtl ? "لم تتم" : "never"))))),
React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 } },
  [["general","\u{1F310}","عام","General"],["security","\u{1F512}","الأمان والتنبيهات","Security & alerts"],["look","\u{1F3A8}","المظهر","Appearance"],["report","\u{1F4C4}","التقارير","Reports"],["data","\u{1F4BE}","البيانات","Data"]].map(([key, icon, ar, en]) => React.createElement("button", { key, onClick: () => setSettingsPage(key), style: { gridColumn: key === "data" ? "span 2" : "auto", minWidth: 0, background: "#fff", border: "none", borderRadius: 16, padding: "12px 10px", textAlign: "start", cursor: "pointer", fontFamily: "inherit", color: "#1F2233", boxShadow: "0 1px 4px rgba(0,0,0,0.07)" } },
    React.createElement("div", { style: { fontSize: 24 } }, icon),
    React.createElement("div", { style: { fontSize: 13, fontWeight: 800 } }, isRtl ? ar : en),
    React.createElement("div", { style: { fontSize: 11, color: "#8A90A0" } }, { general: (isRtl ? "العربية" : "English") + " · " + currency + " · " + monthStartDay, security: isRtl ? appLockEnabled ? "القفل مفعّل" : "القفل متوقف" : appLockEnabled ? "Lock on" : "Lock off", look: ((THEME_COLORS[themeColor] || THEME_COLORS.orange).name || {})[language], report: isRtl ? "PDF شهري" : "Monthly PDF", data: isRtl ? "نسخ واستعادة" : "Backup & restore" }[key])))),
settingsPage && React.createElement("div", { onClick: () => setSettingsPage(null), style: { position: "fixed", inset: 0, zIndex: 28, background: "rgba(20,26,38,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 } },
  React.createElement("div", { onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 340, maxHeight: "80vh", overflowY: "auto", overscrollBehavior: "contain", background: "#fff", borderRadius: 22, padding: "0 16px 20px", textAlign: "start", boxShadow: "0 18px 44px rgba(0,0,0,0.3)" } },
  React.createElement("div", { style: { position: "sticky", top: 0, zIndex: 2, background: "#fff", display: "flex", direction: "ltr", flexDirection: isRtl ? "row-reverse" : "row", alignItems: "center", gap: 10, padding: "14px 0 10px", borderBottom: "1px solid #F0F1F5" } },
    React.createElement("button", { onClick: () => setSettingsPage(null), "aria-label": isRtl ? "إغلاق" : "Close", style: { width: 34, height: 34, borderRadius: 12, border: "none", cursor: "pointer", fontSize: 16, fontWeight: 700, padding: 0, flexShrink: 0, background: "#F3F5F9", color: "#1F2233" } }, "\u2715"),
    React.createElement("div", { style: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: 800, color: "#1F2233" } }, ([["general","\u{1F310}","عام","General"],["security","\u{1F512}","الأمان والتنبيهات","Security & alerts"],["look","\u{1F3A8}","المظهر","Appearance"],["report","\u{1F4C4}","التقارير","Reports"],["data","\u{1F4BE}","البيانات","Data"]].find((r) => r[0] === settingsPage) || [])[isRtl ? 2 : 3]),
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
  settingsPage === "report" && renderReportPage()))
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
          {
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
      const value = showBalance ? `${balance < 0 ? "-" : ""}${fmt(Math.abs(balance))}` : "\u2605\u2605\u2605\u2605";
      const size = value.length > 9 ? 28 : value.length > 7 ? 33 : 40;
            const cell = (arrow, label, amount, onClick) => h(onClick ? "button" : "div", { onClick, style: { flex: "1 1 0", minWidth: 0, height: 74, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, margin: 0, padding: "0 8px", borderRadius: 16, border: onClick ? "1px solid rgba(255,255,255,0.45)" : "1px solid transparent", background: onClick ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.09)", boxShadow: onClick ? "0 3px 0 rgba(0,0,0,0.3)" : "none", color: "#fff", fontFamily: "inherit", lineHeight: 1.4, cursor: onClick ? "pointer" : "default" } },
        h("div", { style: { fontSize: 14, fontWeight: 600 } }, arrow + " " + label + (onClick ? (isRtl ? "  \u2039" : "  \u203A") : "")),
        h("div", { className: "amount-num", style: { fontSize: 18, fontWeight: 800, whiteSpace: "nowrap" } }, currency, " ", fmt(amount)));
      return h(React.Fragment, null,
        h("button", { onClick: () => setShowBalance((v) => !v), "aria-label": showBalance ? "hide balance" : "show balance", style: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%", background: "none", border: "none", padding: 0, color: "#fff", fontFamily: "inherit", textAlign: "start", cursor: "pointer" } },
          h("div", { style: { minWidth: 0 } },
            h("div", { style: { fontSize: 15, opacity: 0.75 } }, t.totalBalance),
            h("div", { className: "amount-num", style: { fontSize: size, fontWeight: 800, lineHeight: 1.3, color: low ? "#D50000" : "#fff", textShadow: low ? "0 0 3px rgba(255,255,255,0.95), 0 0 8px rgba(255,255,255,0.7)" : "none" } }, value, showBalance && h("span", { style: { fontSize: 16, marginInlineStart: 6 } }, currency)),
            isViewingCurrentPeriod && daysRemaining != null && fold(!compactCard, 32, h("div", { className: "amount-num", style: { fontSize: 13, fontWeight: 700, color: theme.gaugeDark, marginTop: 2 } }, formatDaysLeft(daysRemaining, language)))),
          h("svg", { viewBox: "0 0 96 96", style: { flexShrink: 0, width: compactCard ? 68 : 96, height: compactCard ? 68 : 96, transition: `width ${ease}, height ${ease}` } },
            h("circle", { cx: 48, cy: 48, r: 39, fill: "none", stroke: "rgba(255,255,255,0.16)", strokeWidth: 10 }),
            balancePct > 0 && h("circle", { cx: 48, cy: 48, r: 39, fill: "none", stroke: theme.gaugeDark, strokeWidth: 10, strokeLinecap: "round", strokeDasharray: 2 * Math.PI * 39, strokeDashoffset: 2 * Math.PI * 39 * (1 - balancePct), transform: "rotate(-90 48 48)", style: { transition: "stroke-dashoffset 0.4s ease" } }),
            h("text", { x: 48, y: 54, textAnchor: "middle", fill: "#fff", fontSize: 18, fontWeight: 800, direction: "ltr" }, showBalance ? Math.round(balancePct * 100) + "%" : "\u2605\u2605"))),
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
      return /* @__PURE__ */ React.createElement("div", { key: day, style: { background: "#fff", borderRadius: 16, marginBottom: 14, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 13, color: "#8A93A6" } }, formatTxDate(day, language)), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement("span", { style: { color: "#E64A3B", fontSize: 13 } }, "\u2191"), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { color: "#E64A3B", fontWeight: 700, fontSize: 14 } }, currency, " ", fmt(dayTotal)))), items.map((x, i) => {
        const c = dynCatById[x.category] || catById.other;
        return /* @__PURE__ */ React.createElement(
          "div",
          {
            key: x.id,
            style: {
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "12px 14px",
              borderTop: i > 0 ? "1px solid #F5F6F9" : "none"
            }
          },
          /* @__PURE__ */ React.createElement("div", { style: {
            width: 38,
            height: 38,
            borderRadius: "50%",
            flexShrink: 0,
            background: `${c.color}22`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 17
          } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c, size: 19, color: c.color })),
          /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0, textAlign: isRtl ? "right" : "left" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 600 } }, catLabel(c)), x.note && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#9AA3B2", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, x.note)),
          /* @__PURE__ */ React.createElement("div", { className: "amount-num", style: { fontSize: 14, fontWeight: 700, minWidth: 64, textAlign: "left", color: "#E64A3B" } }, "-", fmt(x.amount)),
          /* @__PURE__ */ React.createElement(
            "button",
            {
              onClick: () => setViewingExpenseId(x.id),
              "aria-label": "options",
              style: {
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: 6,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 3
              }
            },
            /* @__PURE__ */ React.createElement("span", { style: { width: 15, height: 2, borderRadius: 1, background: "#C7CCD6" } }),
            /* @__PURE__ */ React.createElement("span", { style: { width: 15, height: 2, borderRadius: 1, background: "#C7CCD6" } }),
            /* @__PURE__ */ React.createElement("span", { style: { width: 15, height: 2, borderRadius: 1, background: "#C7CCD6" } })
          )
        );
      }));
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
      /* @__PURE__ */ React.createElement("div", { className: "nav-cap" }, React.createElement("span", { style: { position: "relative", display: "inline-flex" } }, navIcon("m"), dueAlerts().length > 0 && redDot())),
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
          onClick: (e) => e.stopPropagation(),
          style: { position: "relative", width: "100%", maxWidth: 460, margin: "0 auto", background: "#fff", borderRadius: "20px 20px 0 0", maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden" }
        },
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "18px 18px 0", borderBottom: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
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
              flex: "0 0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3,
              padding: "8px 12px",
              borderRadius: 12,
              cursor: "pointer",
              whiteSpace: "nowrap",
              border: plannerTab === tab.id ? `2px solid ${theme.accent}` : "1px solid #E4E7ED",
              background: plannerTab === tab.id ? `${theme.accent}1a` : "#fff",
              color: plannerTab === tab.id ? theme.accent : "#8A93A6"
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
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "14px 18px 24px" } }, plannerTab === "facts" ? /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 10 } }, /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factAllExpense), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700, color: "#E64A3B" } }, currency, " ", fmt(financialFacts.allTimeExpenseTotal))), /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factAllIncome), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700, color: "#2E9E5B" } }, currency, " ", fmt(financialFacts.allTimeIncomeTotal))), /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factAvgMonthly), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700 } }, currency, " ", fmt(financialFacts.avgMonthly))), financialFacts.topCategory && /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factTopCategory), /* @__PURE__ */ React.createElement("span", { style: { fontWeight: 700, display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c: financialFacts.topCategory, size: 16, color: financialFacts.topCategory.color }), " ", catLabel(financialFacts.topCategory), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { color: "#8A93A6", fontWeight: 400 } }, "(", currency, " ", fmt(financialFacts.topCategoryTotal), ")"))), /* @__PURE__ */ React.createElement("div", { className: "card", style: { padding: "12px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { fontSize: 13, color: "#8A93A6" } }, t.factTxCount), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontWeight: 700 } }, financialFacts.transactionsCount))) : plannerCategoryBreakdown.length === 0 ? /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", color: "#9AA3B2", fontSize: 14, padding: "20px 0" } }, t.noExpensesMonth) : /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(DonutChart, { data: plannerCategoryBreakdown, onSelect: setPlannerCategoryFilter }, /* @__PURE__ */ React.createElement("div", { style: { width: 118, textAlign: "center", lineHeight: 1.25 } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 10, color: "#8A93A6" } }, t.plannerTotalExpense), /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "amount-num",
            style: { fontSize: fmt(plannerExpenseTotal).length > 8 ? 12 : 15, fontWeight: 800, color: "#E64A3B" }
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
        ))), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 8 } }, plannerCategoryBreakdown.map((c) => /* @__PURE__ */ React.createElement(
          "div",
          {
            key: c.id,
            onClick: () => setPlannerCategoryFilter(c.id),
            style: { display: "flex", alignItems: "center", gap: 10, padding: "8px 4px", cursor: "pointer" }
          },
          /* @__PURE__ */ React.createElement("span", { style: { width: 12, height: 12, borderRadius: "50%", background: c.color, flexShrink: 0 } }),
          /* @__PURE__ */ React.createElement("span", { style: { flex: 1, fontSize: 14, display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c, size: 16, color: c.color }), " ", catLabel(c)),
          /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontSize: 14, fontWeight: 700 } }, currency, " ", fmt(c.total), " ", /* @__PURE__ */ React.createElement("span", { style: { color: "#9AA3B2", fontWeight: 400 } }, "(", Math.round(c.total / plannerExpenseTotal * 100), "%)"))
        )))))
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
          {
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
          return /* @__PURE__ */ React.createElement("div", { key: day, style: { background: "#FAFBFC", border: "1px solid #F0F1F5", borderRadius: 14, marginBottom: 10, overflow: "hidden" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderBottom: "1px solid #F0F1F5" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#8A93A6" } }, formatTxDate(day, language)), /* @__PURE__ */ React.createElement("span", { className: "amount-num", style: { fontSize: 13, fontWeight: 700, color: "#E64A3B" } }, currency, " ", fmt(dayTotal))), items.map((x, i) => /* @__PURE__ */ React.createElement(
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
          onClick: (e) => e.stopPropagation(),
          style: { width: "100%", maxWidth: 460, margin: "0 auto", background: "#fff", borderRadius: "20px 20px 0 0", padding: "18px 18px 24px", maxHeight: "85vh", overflowY: "auto" }
        },
        React.createElement("div", { style: { position: "sticky", top: -18, zIndex: 2, background: "#fff", margin: "-18px -18px 14px", padding: "18px 18px 12px", borderBottom: "1px solid #F0F1F5" } },
        React.createElement("button", { onClick: () => setShowIncomeSheet(false), "aria-label": isRtl ? "إغلاق" : "Close", style: { position: "absolute", top: 16, [isRtl ? "right" : "left"]: 16, width: 36, height: 36, borderRadius: 12, border: "none", background: "#F3F5F9", color: "#1F2233", fontSize: 18, fontWeight: 700, lineHeight: 1, padding: 0, cursor: "pointer" } }, "\u2715"),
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
        )),
        /* @__PURE__ */ React.createElement("div", { className: "amount-num", style: { textAlign: "center", color: "#2E9E5B", fontWeight: 700, fontSize: 22 } }, currency, " ", fmt(incomeSheetTotal))),
        sortedIncomeSheetIncomes.length === 0 ? /* @__PURE__ */ React.createElement("div", { style: { textAlign: "center", color: "#9AA3B2", fontSize: 14, padding: "20px 0" } }, t.noIncomeMonth) : /* @__PURE__ */ React.createElement("div", { style: { background: "#fff", borderRadius: 16, border: "1px solid #F0F1F5", overflow: "hidden" } }, sortedIncomeSheetIncomes.map((x, i) => /* @__PURE__ */ React.createElement("div", { key: x.id, style: { display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderTop: i > 0 ? "1px solid #F5F6F9" : "none" } }, /* @__PURE__ */ React.createElement("div", { className: "amount-num", style: { fontSize: 14, fontWeight: 700, minWidth: 64, color: "#2E9E5B" } }, "+", fmt(x.amount)), /* @__PURE__ */ React.createElement("div", { style: { flex: 1, minWidth: 0, textAlign: isRtl ? "right" : "left" } }, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 600 } }, formatTxDate(x.date, language)), x.note && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#9AA3B2", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } }, x.note)), /* @__PURE__ */ React.createElement("div", { style: { width: 38, height: 38, borderRadius: "50%", flexShrink: 0, background: "#E3F6EA", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 } }, "\u{1F4B0}"), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setViewingIncomeId(x.id),
            "aria-label": "options",
            style: {
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 6,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 3
            }
          },
          /* @__PURE__ */ React.createElement("span", { style: { width: 15, height: 2, borderRadius: 1, background: "#C7CCD6" } }),
          /* @__PURE__ */ React.createElement("span", { style: { width: 15, height: 2, borderRadius: 1, background: "#C7CCD6" } }),
          /* @__PURE__ */ React.createElement("span", { style: { width: 15, height: 2, borderRadius: 1, background: "#C7CCD6" } })
        ))))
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
            {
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
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", marginTop: 10, marginBottom: 18 } }, /* @__PURE__ */ React.createElement("div", { style: { width: 72, height: 72, borderRadius: "50%", background: c.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c, size: 34, color: "#fff" })), /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 700, fontSize: 18, marginTop: 10 } }, catLabel(c))),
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
            {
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
          /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", alignItems: "center", marginTop: 10, marginBottom: 18 } }, /* @__PURE__ */ React.createElement("div", { style: { width: 72, height: 72, borderRadius: "50%", background: "#2E9E5B", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 } }, "\u{1F4B0}"), /* @__PURE__ */ React.createElement("div", { style: { fontWeight: 700, fontSize: 18, marginTop: 10 } }, t.income)),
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
          {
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
        ), /* @__PURE__ */ React.createElement("div", { style: { width: 40, height: 4, background: "#E4E7ED", borderRadius: 2, margin: "0 auto 16px" } }), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 16, background: "#F3F5F9", borderRadius: 12, padding: 4 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setAddTab("expense"),
            style: {
              flex: 1,
              padding: "9px",
              borderRadius: 9,
              border: "none",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 14,
              background: addTab === "expense" ? "#fff" : "transparent",
              color: addTab === "expense" ? "#E64A3B" : "#8A93A6",
              boxShadow: addTab === "expense" ? "0 1px 3px rgba(0,0,0,0.08)" : "none"
            }
          },
          t.expense
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setAddTab("income"),
            style: {
              flex: 1,
              padding: "9px",
              borderRadius: 9,
              border: "none",
              cursor: "pointer",
              fontWeight: 700,
              fontSize: 14,
              background: addTab === "income" ? "#fff" : "transparent",
              color: addTab === "income" ? "#2E9E5B" : "#8A93A6",
              boxShadow: addTab === "income" ? "0 1px 3px rgba(0,0,0,0.08)" : "none"
            }
          },
          t.income
        )), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8, marginBottom: 4 } }, /* @__PURE__ */ React.createElement(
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
            style: {
              flex: 1,
              minWidth: 0,
              padding: "9px 10px",
              borderRadius: 9,
              fontSize: 14,
              border: amountError ? "1px solid #E64A3B" : "1px solid #E4E7ED"
            }
          }
        ), /* @__PURE__ */ React.createElement(
          "input",
          {
            type: "date",
            value: date,
            onChange: (e) => setDate(e.target.value),
            style: { flex: 1, minWidth: 0, padding: "9px 10px", borderRadius: 9, border: "1px solid #E4E7ED", fontSize: 13, color: "#4a463d" }
          }
        )), amountError && /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#E64A3B", marginBottom: 8 } }, t.amountErr), /* @__PURE__ */ React.createElement(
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
              padding: "12px 14px",
              borderRadius: 10,
              border: "1px solid #E4E7ED",
              fontSize: 14,
              margin: "0 0 10px",
              boxSizing: "border-box"
            }
          }
        )),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "6px 18px" } }, addTab === "expense" && /* @__PURE__ */ React.createElement(
          "div",
          {
            style: {
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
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
                border: category === c.id ? `2px solid ${c.color}` : "1px solid #E4E7ED",
                background: category === c.id ? `${c.color}1a` : "#fff",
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
        /* @__PURE__ */ React.createElement("div", { style: { flex: "none", padding: "10px 18px 20px", borderTop: "1px solid #F0F1F5", background: "#fff" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "btn-raised",
            onClick: addEntry,
            disabled: saving,
            style: {
              "--edge": "#1F7440",
              width: "100%",
              padding: "13px",
              borderRadius: 12,
              border: "none",
              backgroundColor: "#2E9E5B",
              color: "#fff",
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              opacity: saving ? 0.7 : 1
            }
          },
          saving ? t.saving : editingId ? t.saveChanges : addTab === "expense" ? t.addExpense : t.addIncome
        ), addTab === "expense" && /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8, margin: "14px 0 0" } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "btn-raised",
            onClick: () => setShowNewCategoryForm(true),
            style: {
              "--edge": "#1F7440",
              flex: 1,
              padding: "8px 10px",
              borderRadius: 20,
              border: "1px solid #2E9E5B",
              backgroundColor: "#2E9E5B",
              fontSize: 13,
              cursor: "pointer",
              color: "#fff",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4
            }
          },
          /* @__PURE__ */ React.createElement("span", null, "\u2795"),
          /* @__PURE__ */ React.createElement("span", null, t.newCategory)
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "btn-raised",
            onClick: () => setShowCategoryManager(true),
            style: {
              "--edge": "#B03226",
              flex: 1,
              padding: "8px 10px",
              borderRadius: 20,
              border: "1px solid #E64A3B",
              backgroundColor: "#E64A3B",
              fontSize: 13,
              cursor: "pointer",
              color: "#fff",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4
            }
          },
          /* @__PURE__ */ React.createElement("span", null, "\u270F\uFE0F"),
          /* @__PURE__ */ React.createElement("span", null, t.manageCategories)
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            type: "button",
            className: "btn-raised",
            onClick: () => setShowCalculator(true),
            style: {
              "--edge": theme.nav || "#BB590C",
              flex: 1,
              padding: "8px 10px",
              borderRadius: 20,
              border: `1px solid ${theme.accent}`,
              backgroundColor: theme.accent,
              fontSize: 13,
              cursor: "pointer",
              color: "#fff",
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 4
            }
          },
          /* @__PURE__ */ React.createElement("span", null, "\u{1F9EE}"),
          /* @__PURE__ */ React.createElement("span", null, t.calculator)
        )))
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
          {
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
          {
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
        ), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#3A3F4B", marginTop: 4, paddingInlineStart: 36 } }, t.manageCategories)),
        /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 auto", minHeight: 0, overflowY: "auto", overscrollBehavior: "contain", padding: "14px 18px 18px" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 6 } }, visibleCategories.map((c) => /* @__PURE__ */ React.createElement("div", { key: c.id, style: { border: "1px solid #E4E7ED", borderRadius: 12, padding: "8px 10px" } }, confirmDeleteCategoryId === c.id ? /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 12, color: "#5A6072", marginBottom: 8 } }, t.deleteCategoryConfirm), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", gap: 8 } }, /* @__PURE__ */ React.createElement(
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
        ))) : /* @__PURE__ */ React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 8 } }, /* @__PURE__ */ React.createElement(CatIconOrEmoji, { c, size: 18, color: c.color }), /* @__PURE__ */ React.createElement("span", { style: { flex: 1, minWidth: 0, fontSize: 13, fontWeight: 600, color: "#3A3F4B" } }, catLabel(c)), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexDirection: "column", gap: 2 } }, /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => moveCategory(c.id, -1),
            "aria-label": "move-up",
            disabled: visibleCategories[0] && visibleCategories[0].id === c.id,
            style: { width: 28, height: 15, padding: 0, borderRadius: 5, border: "1px solid #E4E7ED", background: "#fff", color: "#5A6072", fontSize: 8, lineHeight: 1, cursor: "pointer", opacity: visibleCategories[0] && visibleCategories[0].id === c.id ? 0.3 : 1 }
          },
          "\u25B2"
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => moveCategory(c.id, 1),
            "aria-label": "move-down",
            disabled: visibleCategories[visibleCategories.length - 1] && visibleCategories[visibleCategories.length - 1].id === c.id,
            style: { width: 28, height: 15, padding: 0, borderRadius: 5, border: "1px solid #E4E7ED", background: "#fff", color: "#5A6072", fontSize: 8, lineHeight: 1, cursor: "pointer", opacity: visibleCategories[visibleCategories.length - 1] && visibleCategories[visibleCategories.length - 1].id === c.id ? 0.3 : 1 }
          },
          "\u25BC"
        )), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => {
              setEditingCategoryId(c.id);
              setCategoryNameDraft(catLabel(c));
              setCategoryIconDraft(c.icon);
            },
            "aria-label": "edit",
            style: { width: 30, height: 30, borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", cursor: "pointer", fontSize: 13 }
          },
          "\u270F\uFE0F"
        ), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setConfirmDeleteCategoryId(c.id),
            "aria-label": "delete",
            style: { width: 30, height: 30, borderRadius: 8, border: "1px solid #E4E7ED", background: "#fff", cursor: "pointer", fontSize: 13 }
          },
          "\u{1F5D1}\uFE0F"
        ))))))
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
          {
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
    showCalculator && /* @__PURE__ */ React.createElement(
      "div",
      {
        onClick: () => setShowCalculator(false),
        style: { position: "fixed", inset: 0, zIndex: 45, background: "rgba(20,26,38,0.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }
      },
      /* @__PURE__ */ React.createElement(
        "div",
        {
          onClick: (e) => e.stopPropagation(),
          style: {
            position: "relative",
            width: "100%",
            maxWidth: 300,
            background: "#fff",
            borderRadius: 18,
            boxShadow: "0 12px 32px rgba(0,0,0,0.25)",
            padding: 18
          }
        },
        /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: () => setShowCalculator(false),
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
        /* @__PURE__ */ React.createElement("div", { style: { fontSize: 14, fontWeight: 700, color: "#3A3F4B", marginTop: 4, marginBottom: 14, paddingInlineStart: 36 } }, t.calculator),
        /* @__PURE__ */ React.createElement(
          "div",
          {
            className: "amount-num",
            style: {
              background: "#F8F9FB",
              borderRadius: 12,
              padding: "14px 12px",
              marginBottom: 12,
              fontSize: 28,
              fontWeight: 700,
              textAlign: "right",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              direction: "ltr"
            }
          },
          calcDisplay
        ),
        /* @__PURE__ */ React.createElement("div", { style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, direction: "ltr" } }, /* @__PURE__ */ React.createElement("button", { onClick: calcClearAll, style: { padding: "14px 0", borderRadius: 10, border: "1px solid #E4E7ED", background: "#F8F9FB", color: "#E64A3B", fontWeight: 700, fontSize: 16, cursor: "pointer" } }, "C"), /* @__PURE__ */ React.createElement("button", { onClick: () => calcApplyOperator("/"), style: { padding: "14px 0", borderRadius: 10, border: "none", background: calcOperator === "/" ? theme.accent : "#F3F5F9", color: calcOperator === "/" ? "#fff" : "#3A3F4B", fontWeight: 700, fontSize: 18, cursor: "pointer" } }, "\xF7"), /* @__PURE__ */ React.createElement("button", { onClick: () => calcApplyOperator("*"), style: { padding: "14px 0", borderRadius: 10, border: "none", background: calcOperator === "*" ? theme.accent : "#F3F5F9", color: calcOperator === "*" ? "#fff" : "#3A3F4B", fontWeight: 700, fontSize: 18, cursor: "pointer" } }, "\xD7"), /* @__PURE__ */ React.createElement("button", { onClick: () => calcApplyOperator("-"), style: { padding: "14px 0", borderRadius: 10, border: "none", background: calcOperator === "-" ? theme.accent : "#F3F5F9", color: calcOperator === "-" ? "#fff" : "#3A3F4B", fontWeight: 700, fontSize: 18, cursor: "pointer" } }, "\u2212"), [7, 8, 9].map((d) => /* @__PURE__ */ React.createElement("button", { key: d, onClick: () => calcInputDigit(d), className: "amount-num", style: { padding: "14px 0", borderRadius: 10, border: "1px solid #E4E7ED", background: "#fff", color: "#3A3F4B", fontWeight: 600, fontSize: 17, cursor: "pointer" } }, d)), /* @__PURE__ */ React.createElement("button", { onClick: () => calcApplyOperator("+"), style: { padding: "14px 0", borderRadius: 10, border: "none", background: calcOperator === "+" ? theme.accent : "#F3F5F9", color: calcOperator === "+" ? "#fff" : "#3A3F4B", fontWeight: 700, fontSize: 18, cursor: "pointer" } }, "+"), [4, 5, 6].map((d) => /* @__PURE__ */ React.createElement("button", { key: d, onClick: () => calcInputDigit(d), className: "amount-num", style: { padding: "14px 0", borderRadius: 10, border: "1px solid #E4E7ED", background: "#fff", color: "#3A3F4B", fontWeight: 600, fontSize: 17, cursor: "pointer" } }, d)), /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: calcEquals,
            style: { gridRow: "span 2", padding: "14px 0", borderRadius: 10, border: "none", background: theme.accent, color: "#fff", fontWeight: 700, fontSize: 18, cursor: "pointer" }
          },
          "="
        ), [1, 2, 3].map((d) => /* @__PURE__ */ React.createElement("button", { key: d, onClick: () => calcInputDigit(d), className: "amount-num", style: { padding: "14px 0", borderRadius: 10, border: "1px solid #E4E7ED", background: "#fff", color: "#3A3F4B", fontWeight: 600, fontSize: 17, cursor: "pointer" } }, d)), /* @__PURE__ */ React.createElement("button", { onClick: () => calcInputDigit(0), className: "amount-num", style: { gridColumn: "span 2", padding: "14px 0", borderRadius: 10, border: "1px solid #E4E7ED", background: "#fff", color: "#3A3F4B", fontWeight: 600, fontSize: 17, cursor: "pointer" } }, "0"), /* @__PURE__ */ React.createElement("button", { onClick: calcInputDecimal, className: "amount-num", style: { padding: "14px 0", borderRadius: 10, border: "1px solid #E4E7ED", background: "#fff", color: "#3A3F4B", fontWeight: 600, fontSize: 17, cursor: "pointer" } }, ".")),
        /* @__PURE__ */ React.createElement(
          "button",
          {
            onClick: calcUseAsAmount,
            style: { width: "100%", marginTop: 10, padding: "12px 0", borderRadius: 10, border: "none", background: "#2E9E5B", color: "#fff", fontWeight: 700, fontSize: 14, cursor: "pointer" }
          },
          t.useAsAmount
        )
      )
    )
  );
}
const ICON_DATA = {
  ic01: "data:image/png;base64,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",
  ic02: "data:image/png;base64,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",
  ic03: "data:image/png;base64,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",
  ic04: "data:image/png;base64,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",
  ic05: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEXV1OLe1+7T0uGcm6daWG0cGi90b6mYl6hXVWmmpekgHjJgZXW4uHHNzNszMkVbWmlzcoR/f/egnq8XISEjIjVubhmysMkAAFU2NEhubIJmoGb09Aq6uMrAv8///3/U1L0yMEgfAL9/AP92doWPjp/isf9VAFVVqgBzi4uGeKGAfo2AfpGpp8C2yLb/AP//f/8AAAD4+PwZFjD///8MCiS2tcQmJDs3NUvq6vMuK0WnpraZmKgGBBl5d4pXVmpFQ1jIx9Ta2eeIh5cgHjhnZnh+fn5MSmKSkp2UlJR8e5Gzsr2pqaqDgpeamKlta4OPjaFAPlXX2Nacmqu8vLz7+v0ZGCiioq21tMkqKTrLy807O3j5+f4eHiolJSVWVWeJiJirqdFWVlZ3domvrsC4uNPS0twAADwkJEhgXnJpaWyOjKWgnrGnpbqlpbHl5fTr6/kAAP9cW2yAfpKUk6WlpLSvrMa8usu2tMW+vvvZ2Ojg3+ro5/c3NzdISEhKSmlYVmo53ukXAAAAgHRSTlOeHWkkWWIGYZYKoiIF0ZnlzgKkGeEDVANkogUC2v8CC84EAmrLCgMDCxN325sOAQIA//4H/f79/v/+/v76/v7+/v/8/v4E/v8Gq/4FtJP+/f4KsQUq2rVzkgoEUCEG0M0LBJL/Dv8EB/8Guv5Wyg5QAZD+yZRli7IFkf9zBQsIrn/fX/IAAAr7SURBVHjatVmJXxrJEgY8c5j73CSbPd99NNVN99zDDAMqKAISjcl6xOg+sybmvpPNv/6qekAHRUR/WonDTE/TX9dd1aTYCVPq8F8pcj47zPnJAFT4SqV1y48dgJ+qrOnP5sPMteYxc3DrVr1+FT9x7dTUhRnXXZo7Xg5u/ZVW//jxl8iNTOkg+VP8GAE446nU3HkvMgWSrHmudKLjBGD8q19S4AgA3yvng0/ZCOSxiohfBlq8ZAeGkSXyBPz3WK3oNwmeES9uGHk7AuEdr5n+BmDT4oE17isAIf3b/PgBDMtXWsslb2mMnQAHgRKgfLd0bi7F2YeTAPBFaXQ19ZAGTrGTAQjp4cxAusjTJwFQE+7ak/rds6hfvnAyHLic3Jr3HyIPCeBogJMI1y0ROa8OsfleABylwIv4L6YKu7zNQZIY+54fDWDgA3uE+Ssx0vID99fktLvs7uzRRURMtKjJBwCsrOE7YScHH46sgwobmHv287PG3FwD/55NTwGcz1sKvMalBo3OXbrUmH4z0MHkoQC+Yw1PqgQBSNOUAMkxtdws8iMDfJPiAAKnNF2sHAWA8wk2r4T3OLdD+v5xciTnCjXI2H+OZkXFac9xs70pkFfC53z2CABNDGT3pcgfBKCc8DOrHxqAs4Fc2VJCWVoQ5XI5/sztJssT5kwul+aH5YCfgf6pAFb60ACWKJj9Ehpu/bAAE5FQ9o5o4s9yp4jKRCjJOyWAa4cF+FE5XrZfsiTYE/xwAKu6gugXQQl5WCuaATKO7pazi8rlvBLmxx4lQDcOFLR1rPbodNeIUmYBpMueJLIoJZFTvD2wB+As+wUOSYXzHQCJcN8NoMgG0MHQhexc33QbY+O2l05kUkiZj2nG9/WDLT4EapD3TzvfrbPPLkiJgvOnNRP7BLshgCGKefNv387Pz7+99nb+3fy1NXyef7sWzxiZn3/3dH4kk8ZBvMEJmboGyFQdwFAuEGBiv2D3OxuSMMRZ2lW+X0OiqwpTbNlT3hiboKLL16TcER76im7NXBN5QQ6qQnqe6gnwgA36xMEZDwqFQhxxpPCm2WsMgXm2QFu4B+DgVjEjhFjNU/bZbJIKi8iBn82+wmTUG0BMcrb28v65+0TnTuNl9CkbGT03msFmGYV+D2QYlkQJAWTBCyPpWLE6PruOMgxXHATgWA/3Ld5iAJP26U/9qwoyl81JMfMGa4HG9GtfKCPbG2CYjXiOjVV6ZfF/MX2pFNmjIpv4yr7WYy3dA5XFfZoofJAWhSRVIlVgrwgHAhTZ0yoBJOyPyjua/yJ+vN4GIINpAUCrFOgDYJg9jRz3FAq7swzbrnkrwxoAl8G47rUANiwLoJaz1cEimmXPQ8cdYMO8W0Kly4M2ByqfnYkBBDaJ2HtmDU/4BwM8nHGqCLBvjPxdK3k/gFofHNhO6QzVvz0AYhEdiYMKe/5Px+8HwDkaAFvEYIQAGNm/R/N50cVTeKyDIwDw4ofZteJ3Q2De+MKuXj1LKWLhQ6VT3Y9666AFUF/pAnBxJ5xe7vDkZEzm7KeuOjB2KZkW6ATAQjPNH6ZS7xtLABcar//Q9D7zsNlMdH3o6I2GxADxuCrMbgC+9Rgz1oXUc7Y3HzQvnddhGAsqs90F4KO9zNNthFPF51UTAwI1DNAVwJRSl3yf0R63AX6kLTbf+/hOu3scplskpJp5zTFO8GIRpZhyHaA1kLoCEHgBKNgsJDjgV9lIRK+ueJF9Zzvf5q1wPML9FmSY4en0ALKxWD9dEFY+5+MuzW5KBhe/pghgq0NEGIBAerlu1ZWtCiCqqTjYLbLTUgRY1AnZHUCE1DxgylpMKJnza5GjlzeMYLusM/QhVKAhwPFGrtPUP9lL5WDzYJS0iMJOgKAkTPxa3pGdAGff4f4jWrDsRR2th+17GgeTlpfhRcaesNWaY+FQKEDuAcBSL9IA5g12WQMUyZlWuAe0Pr4KHfx2ULbWcZaVM7KR4wSalwicC3EkmS45dMBmJTgw2wCW1O9yTukfmFhiAI7afgPx/nHV824um/fpjG4D/CBrRa0X6wrMS+hwK+xd3MCRRSY50FbkYUrOUpjyRloApICFDKaNHckbyKgzns36erLR1ocN8EoH21QUF/i2A3cQoGDF+0aAjcAkFaNAEwB8YYI9M6GjqTTyOZRLPtfZCFah8J4jwMfI8bW6aFmbOMi1dbAptHqMqlPNIK8xB5Wv7EqCgd7dBsfmfus0aACSUY26KDrqNGv6OED4ZHSG77ifWwCcpy/zK9BPUxMo8Bg/NYyOAHo/oS4TdeEVX7Ac082LoeD+1mIrmqLpNZSW3IHkA6TZ1TP8myk0wGO1l7SnBgJOJ/qD5rKCkn0wWR7a5Qrq7psJud68CnmftTiosExoinZZ0/v4A4VcdbEvHlVC+/w+RH6mXqLLE8BF1rxAypFY1Zt07U1CyOUme+8LK2uMu90pRIsWapWsFAG+UCGqbKtPemWK0huWKokIbcjpziilzO3qGgu2UaGsvvtiSpMv2ZiHPku3ewnzhEuv/B2ASaECbVratHuR9nFHnmPpH8isQ9xZfjfZOti5zkYKAThPsUf8RoG8sF8KHX+1Vb2HQu498glqtJoHPzS/MJ2Ti2ywJgquPa4NcbwX0YQIW503rLIkASOFI3cbq9EOe+gGi7EffKBKt3Uy0w8JNfWgyBAgn80JYXUJJyKvAS62AEjLlL11Ei/EdhrncymTVmvqQbRT+Y3/PQbI6yRgWchGftMysrnNHIlQA5jftBsgAPZLWNG7loVhAEqb2hYjOr8MO8xzs0pBDacpx0PvfKbQlRHANbLSiSh4Um5z5DqFJ+QN1E3MfBrgOr8BoHXlYjHVypbYOYKOituqc9HZ9cuco0YZG1MQUnZEi/RViEWk9ALM2x7ZD9qkJWoNbaUs9RPjy06JzJQSinAoVuG97Unh2+utZGNYvkCW4lREfoAAYoOyShUH8galD8ywAaYPHMOdoYe0AVAFLwFm4n3mXJJWXi9bxcjbYmIdTcd04/tPVVFbZQ8yEiLKi/76bjPyHHSDUPjv2WwsomH2s+eYUYhmGFpYnACV5FkDWy9q5yiIl3H7YM7YYWiHdskUUYr9DR3BJ3/FnGwYSSsNfIFyioQ3Fh8iYbBbS99Uca5o26lZzaE+hFcFkrulBL2Q8XshzNfp4TML58nTbJL3Lj8rUT3gwZX0ny0OKhX25x+lTlMXJpp7aBhUSirZ6QfV22us+IAtgblOSd+1OjOGW6CcbMI9Fh9rU8os8i2Mji5WdJ+CIPj06THBedqcgg2CsHE0wAIvMJSAFY68awC0RrnbPfHJQTOBwhKVaBrgxV/YAIVfmZCk266RqJ7bCJJJP2RfObXqywVJAFIW8H+SKNflwVyKCzriYIHj/AsS3B1lBeWEUI12kYomj9nmRVGXRmMmVmZ5e3NvXi2jS4P5GrmMAR7V6yxd/Og58OqAwiVfksJtN7r5XYVUB42Ducz+vRX7wQQxXGFvsKyvzvQ4mLNCH3NVirca3ZRENe0zNR+Cesbr9XZVgYUdfuOSRydM+ydlfGu6jeTPUvtPVlAbY792ntlV2Mg5d7dJJkmV3MkM2z5F5qpnUJeZrdnvOw8FUXdPB4dGpyY1TbVJP91cnbw5OJjh7PoOB3PLkx1TJyeTz6vtHy4SLdRE61yox9Hlyq2J5AlSL8KJE8VOgMrC8JMv+59yP3oye1HzqTdz4O9n7d49AcDrB+yr89Ro+4fOfSfry/8B7TxzPm9zQL8AAAAASUVORK5CYII=",
  ic06: "data:image/png;base64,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",
  ic07: "data:image/png;base64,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",
  ic08: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEXh2p3hkKHaolrY22H+7ditoafcaJjia2yl7Ors4af77duilcrCiz3w3dC1e6u6m07+8+Zw//+xsDPmxKu6wj603XSfp+LAzzoREWh/d8D0sbgAAP8A/1V2cJ+k/7S+34zdvdcAf38Af/8A/wA///9Vqqq2kbb/f3//f///qlXU1H/w17cAAAD19fjPeUzUhlf///6UjMjPh2PmuKLmtpqDeLn+69ej5C/02Mn4+Nb+/Pi56mr35nLqyrnBu9zPzOXy6PHZspqRiLf65FnX1Oq9gmbzWJG7d0+CeMH2d6bFbDf/v7/QpY2vhpiu2TjG53D45If/+c/RxNTGe2XtyceYkcfT66eq2k+w5k59d7Wak7iiepKtqc65ttXw1+fu0rf69LO6wkHIlIT/7NWe5Sr/8tS0aDjmrZH05tj//ffJeDzXlq7//wD/AADNx2vN6o//69QA//+2dCv72Gqtdm/JqE/Oqq3ZtrTkpWq4bUmjibSwli3NdanRlnPJ1030eZhfVJQqAAAAgHRSTlP4+P//Jv7//wsPl///7v//agP/sf//B/8D/wcBA/8F//8CAgEEAwcCAgMSaAD//v4B//71/v9S//n/Ov///v////3///////7///4E/f////8s//////////////////////9k/1L+//1E//8BAf//NgH///////////////7//2+qpA8AAAd1SURBVHjatZoJQ9pKEMcTDkWtVevT3se7r5CEGEQUJKZRPFEpiFgOW4+qaNXaVutT+9XfzCZgiBE2of4xYQNkfszM7maywnBVibg75lpVX1/9MVOzj4Dj334X50CiKM7Bg+zgYTzdeoxNkZw4NxcIoLX9mwDQo+O+wUctu8D9FRjk/j6wATx99DPHjY7u7u6OgsiOVvoZRKM+bnDQLkSojq1Olh1C6XunmgDFO7c6uD4bwHFfoGOLmZAkgecFQRLciOeTyZ55ZvmXQOD4pgd9L/7p9Sf5ljQ7O7u9Pd/JiQGbEIlPuc6JFgF7SADAH6RPWnMgcsvsZYuA7WTykvEdiHZJBmjHLiNLkAH+THakD2Q7Q8TlRDckWbTvRSL3xNc5hNkaCbpQGU6U5M6jOvuWbtrBDcvQgXhXgAwBHNWZtwCe+AItAEYQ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",
  ic09: "data:image/png;base64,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",
  ic10: "data:image/png;base64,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",
  ic11: "data:image/png;base64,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",
  ic12: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEX02t3m6GKtlWHhn16inKDccVuh+Kfz3JtsWTHbu4bm0KH+8Nf2r7D/r//e1c+x73JyaWtm9fWHcDyysqkA//9x/3Fr8qaBcFyrqyb/AAD/AP//fwD7fILenjzh3Bf47rny5bdDMht/fwB/f39/tH+qqlWq////f/8APz8Af38A/2YA/6p8fIh//wC/AH+/P/+qVQCFf4O/v8mZ/zP/qgD74F8AAAD82mP7x1L82F3stkvorUn///7tyG736LH32o3ZpEfapDz445FQRk3+/bNKOjD++Mv//rH+9Mv87L3+9stZUlr++8n84nTlZm3//wD99MrVt3Hw2an357XpyYv//3z//dH768VIPUlmVU398rj888dsVzPMq2v7/Pv5+riOeEzhpT346cf67MT8/5Ldw3D/f3/0hXn97Mn//ul0ZE31p2z98sSZhFDxeXX9g4Xw27H467f968xXRzmvmFnabFfesUT66bT//OlhSyzpmlX1lHL/6Kzp6OsA/wBbVWGR6IeLAAAAgHRSTlMWCP/9//8JEf/99WsKCPQL/wP/BAECB/8EAQEC//8Hbpr/AgIHAwMFBAIFA/8CBAQD/xgFA/8A/v7+/v8C/vT9/v/+/zH/UgqQlnH/Lf//AbL++9D9BBHM///+yv/+/0n//6zxD/8C/5Ex///y////1q5V/////ytL////Ff8B/xNdJSQAAAjqSURBVHjarZqHf9rGHsABO952VtPkJU2T9nW9vU9InCQQIKkKlA0B7GAbvPeoZ5L+6/3dSYKTdAzjd58ECyR+3/vNW4QQ0zDCOITu1V7+A1dy8Pez+wEjL2d/YDy9h3z8GNOOoj9/+TgAQOjh1MdpjKfup4NRpYSpqc+fvQAcbpk/r8+HyN1x+x9auLROTt5kQAR++NCnwd/0UkNTSmYIVcaUX8HV05qiqYpZ/QGj//gAOGUpclRWi80UMsbrPwpbiirL0XJbX4S3OR9AP1Gj0GStmUELY8n/aCq2iIbZM0zvKlWSo7SpyjxCf7i7/MuaYkuQ1W3MAzi3CcGaDjuf/vSn0cyP/ntaK3YF/DwYEJWVfGYT36n7qAXmj44KAELtFLJ6sNQvulffok6rpHa/PQIAninpwwh/oQSMc0Y447j3DgDiCDRKvGL8EmVqvu/2d7IkSe5TgmJmmKzO4c1NjA1ouAIXJMhDP9LPw3rPvVH6/QEaSLEeQVaa+osQdvrJ8SsBQE3TGfdKsZg0CAD3GUJUK+kLIYKArKgYqVRGJy2TShkfpx0Iyd4y0/9hAEpgHaE7N/P55r7itv1m3tRt/1zWNCHKyh+mgZcgQ+HSW2/e1hRV1UjLQqMXRaVttlotnXUv7f9QgE8HQWmAcIHXNK3RaKiM/BhtI2jgIcjQBJFLEFRAe+0TG8HJMa+jiRYOwItx3/XkU+VHArDBGhVFgauBKLp/RdtAdgiOZiJGhz7W8bHsrkGajqYBAxhFPrET7ZoUGwngZMtd5IMStgNGcrLdi7vJh2Z/d7Qourt80TbTiGE6Tv9tR0ijmWgs+V0dhha7cfvvBNNQDSQmv8YiDC1291DA9sNgE3ULhDAGgXxlCCBQ4O4GEIkKI80qxjMQ9RsZpoYDhPEBQl8NSvI95XcdPRQgBqv+XVofE2Ua/QFif4OInNva29EBgwze9zGNq4GuBADiAGED5AvaCe6uYHoASw0oELzgDPo8QAl3Z7U9wLoQUEDsvgwLTV/b14MmyvQsxPaRWoJnDnGQqRSz4wd8bRX9ALHbQ54HBuqgtlteQA4ZTZUTQ9mskB1omKzAfwAmzTkWgFkLMYD4+cH5Rt/CCSm18mR1pcC5p1l+QKsYBKiR9KPJ+u5KX0JhOV2fTNY5DwAAswADgjQIiHzz6NOnpd3leJ8AAvmRpQ+TyeVCEGAGAb5SLQrqTHrywwcQMCPzo/08nYT7n56frQbUU30AjEzVV0pF4TxNAX9N1ueY9O15SHuSTn4CwKPkbpBeCwCEgAYHaXDB0uS7d2BkkROT2nI6+W5y6V/Jej2oYttAOS9A5gDeJ5PvoNUjnFQWRW0m/f598jd4YCYQAGrbXQK7PsjzNHhvE+qRLC+KiAYAgCfOAkmiKqnhgIgDqC+v8JKJaJCE+6DCcjALfQCuiQoAIITkdZlX7UQtQmwIPUgeBPM8oAHHyeoy6WEymX6iCtxl1Ib7QCQAyLY7foAanFJAIkH75slGn2KUJQ+cpdPngWWumG36w9TiAITCwerM6vlGNjgi2AmRLaw+v17lVAoxm/cDdJU/aZFVdnBghgm3mG7IvAjQApnMVFPPmJ/tyhf5IyhUdI57/MUOAG0OQGQTl9qEQQwcsP3lOpcz2uXgzJQFkCt5Q96Af7JPLGdIU3Rc8QyZT6fZMBKDEUOyM3K9vAutvlr2KMHRQG3oyAP4I0rlG/aOmrdFWQDUHlo5riOsmXpfcrdPALBvddA/uwCMd7bXi+V4LLYWi8cTiUS8+3rB1J7sgQN4XmB6HXWfJy+v4SUOqyS5eLy+bbzCNgCj1Nu58ko8/vr12loiHluDhxP2/4QnZAu7kLm/1c8Kmg9gN5tCSfH4RLm4HUabFLCIzLmJCYJ29jOYlZQ3NArXMAIkI97EjXoa3Q+hhNnjKt05RDncaR3PFuaKnr3PbqJ5CWfpM9vFXfGcGiIrSrE8W1yn9icmwsZprb2tm4oPAGs28IInSCKrqx6klEhcSFFfvGpN69Rcty4hdpwo+gJ9zFQQLnnUlYhBwaS8eO9eXRBfEb/akP+5s65wJ+ObOn6XQ68s10iSBI5OxBJ0Y8BX4kTPhDQqXZDoiQEHnnQUOKHGx/7Z9fRCdV2jXqJhEKeLfu8MV/Sua0THyWQDgsbOBf2CYoYxxl/+wAIefk+A03mF9D0eX1sj0STzJ9M8k9FdDsqQomrbROjl08ceE4W/f4aMq/W5AghPrLn7CY4IN5/drI0yuwYMDd6CreLxQvl4fieMnvrXB/Olcpmaht1OcPY3oF9ylEiQ3O08u8+SFNiogASIF2bn8pnvfJPfUHEWhK+oKpsMzsKainL2XW9uutuLMckXAbTMlWUip7zkXULBiAalYqVYsrY96dZ1o73Vtjfx4NcHD272XEbAR6qS3zaPSVeLp/+24yjkHCLNl1fKRXMHYYtDEGlw3YD4X6D9OnHDusK7dKrikJ5XCrNLIYy9S6hTSw+RN5W8ErQSjRTS+we/UMQef8Wg5Ome/0fd0jOc4153NbiueQ5kXIRsC6eAGH8+X8sEz3i6gE3snpxVTe+Rj6vDxOHhEUj/6ujwcIIrv6nbZs/hSgX31wCjS1PxBJNj7Ymtra8OCWBrjzMOg39biHO6xzlhN4zpK9+5lUjmLPLe1hH0/mjrdsK7OibXmmJVO7xTMQ4g9wIckS/KAU8AYetoa+tWDiqg7b8J88/ZuL8RqBgotL3vNVOUEm5vb/eCyxmtsU8GrtEBxBEd3ZzzIZzzFn8N1PbJ4NLvpD7U/3wVZUr0gNurh39vQlOa+qAzTz7g2TMYSDFOWU1FU33DuouhKE2pWYN/AsAHTE2hxUXy+4Sv9SaoEdDDNpemqs18ashhat8fgiwu/p1ogcIZ3aopRBGBOW+GsFeUpnWV6bzCYwLcM1ia21b+pFQqHauq0mg0FLV4XDrJ5/WO66zxAFOf6bdhUgOvOaNazezs7FzNW/NXV3CBq9PfvqjihaEH8wMA7KF030hD4wO8sjYxUQWHqtWqsYANA8pZDv0fAeO33wE/LBj2x4W71gAAAABJRU5ErkJggg==",
  ic13: "data:image/png;base64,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",
  ic14: "data:image/png;base64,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",
  ic15: "data:image/png;base64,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",
  ic16: "data:image/png;base64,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",
  ic17: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEXgpaDs6OuhaFClpqnTV1rw5N/u0NCcmJ3v2tfEg2HeyLVjXGZUVlidn6isss/Us6X5rPHv6bSdoapcXWkAAP97fYbjvMKo3KT0sLUV//+QZDet5uD/ev/fyK80GD0nL2p7cZ9mmZmujW3/AAD/AP//dH/feoL//wAA/wB7e/9xqnF/g4u3ucIZGyQPbx9VAKp5//OwYZ2bm2O5t8D//3/czrgsMTc0NkA7LkMAf38Af/8AqgAAqqoqqtQA/6p/AAB/AP9/fwBsb3ZzdoB+g416gIptttp//3+qVVWAeoa7usa/xdf/qgDQonP2vMvsvMP6ZGMAAABHRVKxh1vrVFk4OUX+/v4zMjxpPUeqqarOZGY+QE2ofVJqa3d5fIbt6+zKxcaqq7nZdnDLy8z5Y16ChI/k3eJPPUnhyrXi4eOZazyYm6JXWWJmZmbu2NlmZplycHhTLDerVV7Kelzd4OL48uj/zMx/f3/lc3QqLDauhmXa2trd3eL1XGCccUTtqaqv444zAAAAgHRSTlP7Hv4O/Vr19ZX+8/ULphOlCBlmnwFk+AoGAvoOA64IDA0F/QEBA/sBAQUFaNLxBQMGBQZlAmObm/4CAgMDBgMCAgRlo7D/BwID9qpUAwt7mf4A/v7+/AX6/wP++Pr+/mf+c/4G/mf//v7//f7+Bf0FZv///v9mBQT++v7///79+r7M92wAAAi1SURBVHjavVoHQyJJFq7qTFDBNDo6Oe3M5nQ53+1evrMIxZAVGJLS7gjYgAz89X1V1U0TGk/c9p7I0I9X76sX+3U5iNwxIfaWtqzWZ5b8VdpHCoctSgVAOn1Hm09zAEplgtXNk80Tn+nrr4nMATCR9UI+lA8VfCZ9k7SYi2SyWfi03+8n/aasrobfUETCZPMsBdcxvymlFwkGgIdkJ8QAsr4DnBYJBRe1yJ+4BbUY+/GRkgBQ5gA/MID30oWiXCgZl5Tpi9VIeusF8CGRSBz5Q6VQLMtd5AKk3l8oAPDBH4CXb2uxBQApcRuASsXTAgaQvIkFlYq3hqmvK8sAFlzELEjcaIOzEDcDSAoAn2Lg7SK/AVK3AOgJ8h1AuLmEGGkaGiOfAbj+HhrXg8fHV42GaZpj1JtCPqr8JACRJmh8DHRlVq+uGprZMAVCZUmqrQbA9SOuv1GtNjqdzrAKRvS8tn7bIDv6GUBjyN412wYfAGCXGaF/2BgOq9XqcNhpaFrVRLcBSFxngGZCCBpgwxXoHzbGPb8ASraDTKSZVWYCRAHcdI0JKwIIA6oNUyqNwYiqCIVpar2KTwDHHKBjZpQMGoMFYEWnc1X1FwBCbEJDVzJj8JNZZcm63EcrAVR6dgg6msIlemMIMdRDo4p8isGuXQQMQEmwrK1CFKDc/AKwk5S7iFmAtGqnMexU/XLRkesiZgLkqml2oNiGZs8vC4IMoNMBC5QSBKABpQZZ1NBKFR8BjoeQphm2fWh3UAdXWhX5laZuJSPwDrQiqOMGdNSxf72IV9oVaxNVExwETU+DXpTxDaCHdjlAo9FhLXsIMYA7wmrdNHlNFk3aqal1mP+hBlir6y0fm1abi/gNwUlVIHAQdLpx6WglgOvuaB9cBA4AOWSikt9zUQ8mFgQtD8oBbpeodweDVwkGot1dzdQQKmX8nuwq9mCHUADxye76qXj14XdBn28AlZUePG4D8L8eEG46vieXPELdSj8AxG43vv8EgORdP4D8HwAkBWi6gDL8wqukMrMiCzLiSd8BCAuAZK329npyBWqLrBkKTc4q2GnLOtk5u5vTFp1bQAlZiyXv4rwoqatE5jE4CX2aSqWSWf+I6UqebYkjNUqxXsifnYXyPhIoK+jqelocaxJZfffDzs7HO+98oo/hZ2cTU0yozA5m7+rcFFNStvjJryWft1qt8/MnsgV07pB1jnHLkhlTbp3PkWzJ1nl4jvnkicWWnbfOn7Rk6h4tz9C684FSeFGHSz22KONFnsU8Quns2bWjkVA8rwj8COIHwC3L6Ykcf2G2le0pf9DXjIv515OtoSn15c01XV9T2SbcTRL1RNf1T1S6TstT25QZ953sCpbLdJ2sb+qnp2sMi8wBWPJjQrZC/VQypp8QCzt2hIms5/v9VPbUII8mW5EJ3opx2X8SOuVbuXDGuCArfDUNQB9H1kJ9Xs75nTTG5Eu+LVkuJDk3pRuUn6ZbaYLl9FosxbhZXaWOFQ/fOLJ9kKUWc+jzaRfJ+b7dL0IkXSafA2tfJmtnfdGl+qeYxx8WlsnDkCsbtl2Upq6sjieWoUkw1/p2w8vmi87Xj8hWzOlS+cfcSR8x2b84+rN5NRxx/ObKFoRZkQh1LaCnTsNLhtaIbfdn5GeTNhgKuxV0mnJkC/9gspRnw8QFsZiQPYxEXACspya7AgBY8jwC5v/c7bOP7GgtyIqs/QpvCdksB/jrRwdfkPTzKQv0/sQCg2DutcM35M8Qzay4fQi/gov2XdnY1nqY1wLGYXBRytag43vk3sH+bB3IhX5SnL6HqJ1ih5ga3wluNnbK05vRPRIO2bAQ5Mfk9TovSGoU+ikBC7ILQSb0E0htNi/93ZhU6J5MNs/6v2Dn/nD3IC++FN4E2RpL+FpSN8gf3OqANEpxWRl8TMnhFADrEsXjUKxWC+kmxtFXn7/m/BcYo3yNcYuT4pOnZDVoDbKtgGIV5WPvYyHdgDqCS+wC0EP8XxjOkSRJCI3HyFB53H6PDXaVuQAuGhsGfcE9xLiOLEJGlPLuoxpjuJSErNb9F3dShDoWGCijiCe0xIdERjNEuzLQheBWKokjtCvCTDVXFiZLpPLGi3eRorDrowpMV6gO3Gc2wHNCIyqyl4hZ9OUG71YOV4xjlZJ2yVDVl8r0wyLSVG7ARANXEdCwsJdbQCOGPrOot8EbooFcLqzr7arkG0qKmZmn0YzWJdsPyX8mshyhN7a7BWLo+NfGYAbgSFgwC1ABb+yRKNF6U7IVAFDZLWYD7JoaPHtjdQIAH6IugPAROPbZv7GGhFdtgB4yWBmbJZdrW0Ci3WBGUaZn/bExqQPQH6xLktIutUuldpu9KeDYqPqgHmDcEuNzQnUjioMIpliHA+JtZKr02yDKcQ3ttmCXQAOmMutFFoluDCQpF2i3AwH+1g60BxIyWCLCx3Y7zt7agdwAuEHEZEtcEhTBv4PBABm6kGXL4QULAkwDcxIifyPf6s1RLj5LgxxqgqZ5bvxpvOnBRdJoXgPDZWFAryA+T5vN+UXxeG7kyW2OmnEv2dECcxQEE17B8Es3Bh6qBnFpwYIBWyZJiwDx0f1FgHiQW0C8AUCXtOiM+DJuc+QFAIkElfxHvMyC+56OG3lw46Om5GmBxZ4PvAFgV8u4cS8LcguyOQBIp9EXlK4EMPIGkJbG4PuDZUFuSk3PGHhvZkkWEZ5FT6XmQrYwVbkbp6lHkKGSis/uUfRqmz5A95kPXYrDTw6NgBvPzfJzgRyTnWUDV2Im8HXxuCP7FGECAL/bJuoDHaF6vR6s2xQMwusB+7NcfY6Q4Abn2EF9XjYIpEZZq9gnB4Sq3WKxCL9dRsUu/0hxt6iqRZvJvyx2VRDtqo6kTcUuxkzBLHVVsv/bbYJ++Zu0bN3NI1S5/Ct7dHxGL8ucLgXxj3Tvsry3B8OB4Itf+o28F8WXsiNpEwUFl2WMy/ZypoHKfKxAd/3ff34EH8lP+WXMWnQAAAAASUVORK5CYII=",
  ic18: "data:image/png;base64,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",
  ic19: "data:image/png;base64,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",
  ic20: "data:image/png;base64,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",
  ic21: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEXY299jXVji5OZdSSKgoaOanJ6NbzGUlZciHh1hYmRgYWajoqrRrFjNztAnKC311pCpkWP51WZeX1/Q0tRELRPnsD2JclinhjkXGRio4d6l2K/btogA+flx9PW8vNLP3rAKCnE9PUEUYWFtbZhqpaWlqVbipuQWGBoA/wB8e4FmmO2oaWk+QUF/PxVBPkRwo2SnbJyx0mb/AAAAAP88QDxjEmN/fwB8foJ9gIN/729V6aqdYey1t8G8vsGq/wC+w8X/AP///wA9PUI9O0MzM5k/QUY/f78/v78A/39/f/9MmTN3gHl/gYN//wCqKgC/fz+7wry8wsT/SEj/f///qgDEsLDAvMP//38AAAAEAgHj5+jwuUj6ylX+/v761HDvyG0YFRInFwh+fn4pKCrMp1Q1Njg1JhBJNhXx9PVVVVZHSEltVypmZ2jovGepqanVtmp0dnf62Yvd4+OGiIi7u7uzllCnikfLqmf6/PmQd0xXV1d6ZTC0tbfV2dmXmZlNOidZ208YAAAAgHRSTlMV6Vv+YvD/nueZECb//An+//9gmP////9cCxP/AQQVEwL9BAcFBg6TAdQGBf8E/QUGDAEB+QQCr/QFBwVS/wP/AgFwvAWcBAQCAgrlhAIGBKWCBwIDDYoCAPz///8F///9/gP9//7+/v/9/P/9/wX//v//+wf///8t/wX//P8H/mISEHkAAAvaSURBVHjatVoHWyLLEp0ZZshJcc268e7uzTm+G1/OOXQjzSRyRkBBQf/6O9UzYF5BvfN9rspCnT4VTlXNqLCf+VJueP1HgeuTnwdAiP6J/2NfiAcHEP4rQ+Ebbwkm3iXYewI4gjn4V2kxMdQ0PWKEQiFd04Sk9BAAJw4w6Dct9KdOp+pallurdtRQaAjL4oFc1E8KLaS+x89dpZpKEBt3xlBmkWWixbQvqzVYPVXV1XQ6vaqeBvCbGzbEjdm2AACOOKxaMBgYtE2zS1e7bR7UCcIYssd35DA7GRgkVBhb3WrncRXiwQJ9z5ttQFi1zGPKgTsCfPG+tG+4cE46hYMHAja3uGWX6sHDLiBWOH8vJN8j7gAgKD8d2Id7RqmUGT+2z0c5AEJLIFEMsSMmXopFPaWwnd8CIsYyRc6D+Xz7mMJQDgQPDoKBFRu/BALNvAmEhsaior84A7GxTeSH8P8Iri/D/Ep6q9nc29trNlNp+t1DsNQhEg2B+GRRFyH/2bBn0fnJfnlExqeXOShLNxFCRIbgk38vyABhfiwiLj81pf36lmf/UbDgQbTLkkPB5rVlhOEOWSSOTrQwt9LdArKl7h+/GeB189EMoW6aaYtHhHOnNHXY8lO+muoG6ag4O3nm0OaBQs4Di59yfpDvqrwTW7wYAPA3FlN56TA/WOGnvlviQdi0y0EPIge0spkHfugOdZBk7zK9yk/bRCDtOcgMTIvAB0SWHnQLJd6ILewk5dmzJFu3+Gp3rcQDW569R2HoXVotcb7meSlu8YCZP+Z8cUFSyKvr8BAROPQJrHD7sGk2Byseg0d7TVBYWzqwuHEHgHdQBLxcSMEtTc8csikgf4zH/WrIxcMok3aJjxcHePmE6Q1ez3XLfMVPUfOUl9p+BnmZuocqqC+1w7zx5r5wDbziHFGMoRKlWQ2YlK8FHN+cIRQCPJADyeLRxfnjdkLKRx7AEnJEneoDVRwvBY4PzyTjmJfjZwBofp50b16whesKCYW9z5ZdArD5mQgdnkrJtgezV+q8VEjVzxgMdQwdFwi0mN7r6VcqUWF/pTo+pggGzlTOXBudnlrc9rNoDypVN1OnvBZjv8D5hWJUXbca+gfMnnVElbvLLHkFAK2+Qw5e4Ssz+48e5ZqpFBQ8mJP2cwA4XkLwOxsAcJj+lVeIVZ197LNwWPQpD1/H4C2m9XC8boDbexeuJsJS95NpwAEQt3kPWXTEYhGaPFYRqar2luIjiAh3I1cISLnWDB6IA4AXZmm/JiNRngKYaW4N8gOb/4DxIklBU7e6qcMAt4zpkZVIEQSeAe3TKw1nGOF2vHvAp0HIrZXtoGk2g4h7zkvTIAKeWuNcF2CMyre3urlcfsnmrs6ee5aqPBy5pl+A8nOpRWa+DIGYaZFdrkOKXO+FXIFbIxNxqCXZNrywzsuH+VwuRwXzK5aU82sIPXX3OdHZFecrRKEZHVG2IdegYO75B/au1a1pkoIAPNTZlR9aR3sigDx6kRWRBSwSvNb33KVcGA0ULz6QGqLAg02vdA/rVAW++JFaj8zuKi8u948E82Jg5ggBnQLTxvPHCoslo+dyVtOGfskpskS0Bi+3iYLt5+Vec4WXfDq5NQLLy3aA47ET5jEmH8FJbkSwD6WXZhmqGK71GxY9Y/C5iJT4ap4EPxz0Tx20Rx5ADtG3DvLUhNZFUlZUCBMyWhxRgAB0NNb3KsEvuFgDn3h13kWonBq3CnnzmDj4VeBPF4W0tJ8HDAi0qAx0msD5IC+dhPyKzGpNCoaBEc56O0ORgGYp/n/pLrGWCOUgPijPntsrjMqe/UGJytZh27KieA1G4KSlHHmupg91Xf9WwBzm/CIN/JhkT+AigChT8LctCoN5bNsgcXBQgFxjeqTBrgT78RIv6uTVbfYcDqplDZS2CYDcEqipRtFV1RDe0GKZargG81FxcXzf7SNwQOg2B97sW0YdyB9cFdMv+rX1lfYEpJ+JGLw5zmbxb1tmUnM6IXA1xmJwUSSDVc/LIXG2H/SZVqWx0ezGD33TcoPC/N6leuKq7n8ixHknO6kQBS8KiLNV63Qw/Df03f+QNB2d6wuzFhhj+ireU4/DH4XBaKRijRodYAkxBzhirYfTyfeFilydZHFVZ3HG2DquVMY1ErtnbPOkf/0SuMm0ZXwovHrQxhLSNc2U/BYsQzKKupeKUQH74ay8EhZ1bp+CO8lWxqAp3Yjrf29dBXCw3uu0RNml4FqB9qdCYSCjzBvRaQ7CPu9UiMF+Bdlep0SiVOU9vNSgRDuRvvnpGoDNnf6vWeyXvaJslnapVLJtW26AyzFKD7L/JTl6P+tTKEKEc5JDieI+qZJstPzh4tMrAC/w9YQJJUS72uwKG/qQeSr8gmWewn52dp3FGZN3rTKpUVGfiDfeq3BIaaPM6HU6H9R645QutViKQJRlahfsZ7Og0F4iBOpW4x7nrxR5t0NTNE1TFCnZyrWzk5he/itCKI7IVC/ZJwplSQENg4N3DaXWF8YHRbpqxrd0f+L2Df5rso8t9L9X7GezHW6teU6iansaYrFNJqYebsjSvxFg4/c7nje/VsRrYPy5eNV+doJUjUvdRmNwQ+wjWSlh7zJkat8IsPPNJutvSPnFe4YRz/7+JYSzOB/QGnoi5r6lBsuPxcaG/wZNxeLfmVyyDrRJwKewhH6BXZ1uleGLhpdkq/VmAO/eF0gOtUyDyqFy1b6kUPe6Z5oKGSL6zraYg0GLUuclaboIqQ2Et5i46h8Zhc98SaJNGjr9nAB+VG4FOPElVmRCsrKricp15rOJrGGBgtc9+XR0fKmIzdtjwHaimPneC5N96/rj01VJ08ghnTSiGeYj4v6v13MAIH0yVeS0PYIC9io3AOzLOLe9KalE47WX5LdmkRxZLZhfbedT0LLJTQz2K5CItEcBW2JvSHK3/bs50lQj6Va3zCXKcWj0TQjZSdGnkKNUvXw/4waAdxzMYlhq8qZJOV7mbiL7JgoBk0QvP7BowG/NVWiwvxL3lGyJZr5G5Qb7+4kKVHbNG/QC3E2yl+J2ACWGnDM9+/TJY2wCl520T79XcGXHLuZM0xMMvqxcMHoTA9RWemYfCcKlk/bPVTEsJxLG2DDQPD6g22V0kHSJG8L55xe3AHzOlrEjpWb25ZAr2+706JVsAqYbRcuatj6b4kx3G5j4UHn/zQA/fcg6lp96UwrNslQL/+xjo1H1TFuuG6hWazQNt1O0LxSjzHl8i4u+/5i9jYUtnzuPkParDY7pNGRPcYtqr7G+vLyMwRS7PF9RsRTZEcVxbovB648ZRPI8AQDEy3K8SsgRDifvRWBZ06afkQMPl/sOuz3ISWJwgQAlCJaZhGe92Amt+6ZjSjLqOE6U6eudanUcccTRHA3HYWOLxy8jYJGSyhdWozHK9GTS2Zg9g4GIbsRiQzGbi26rAxTnZQBoGRxf9d3QutQdX8z7DOcv38tvn3G7K+f/Waa2sZzwWiLhortfexcHnhLz9mRHjInCzH4+3w56I31v8p2L5iui932OxlRqtk2JQSM8DcHFHk7/w6Qnb5Sf3BPAAYIVGJmmmTcLA/LOUyNLugknURhEUtyTwROlE+bWaf04vSqdQ2KXqGDPqk6+K9KU++J+AIL1M5HwdAp0VZeHqe+juXBjXJRT6D0ZyPtmkXC1Wqw1XkUyEX9wHJNEADDWOrovgOjjjDFdhyDQeoIGhNFrn5Y/DImX2tZdGTj+KZN/fHf4d4TWoA4DWatm5rZ/y/i+s/PCOXJa7PU3jNa/4sTr8dgmTx4IYPvs51jE8sNgUYxb4iEA5BNI5Q90z9VhtOFIJyEMHW1eJ80B4D3xZbuCdjRCwL7Ke/MiLPAQ9IiFIBX73gLrLj+Miy5cURIolZw0lgOW89AAfUWGoZKdQDLcKHv2wAD0GJPCgOECS30tirX9gRnQRhKCau9DjCx1d77nOQsB0IPxnryfZqnJOR+pLfoofZfujJHYOUfsZwHA3vCqYxhiXrVeHACG6a8tHkiLblxA538eeJc/Z2i1FnjeeKe/l1jkbwf+D2X8xX3SoimGAAAAAElFTkSuQmCC",
  ic22: "data:image/png;base64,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",
  ic23: "data:image/png;base64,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",
  ic24: "data:image/png;base64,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",
  ic25: "data:image/png;base64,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",
  ic26: "data:image/png;base64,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",
  ic27: "data:image/png;base64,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",
  ic28: "data:image/png;base64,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",
  ic29: "data:image/png;base64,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",
  ic30: "data:image/png;base64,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",
  ic31: "data:image/png;base64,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",
  ic32: "data:image/png;base64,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",
  ic33: "data:image/png;base64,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",
  ic34: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEWgoqZnaGrb3eSbbx1kY2UgICCdpp2cnp2enp5lYWNyUyDP0M1SMxHe3+CqkygkICSulVev29wgISLZnVnh4a0RamrVpCLmzGA9PUFbW158fIGx5Kbr0ybh2prLzM8oKix0ex1oaKGmsdvbr60JYwkA//9/f/927m5/356UeE206WnBfR7u7nYAqlUA/wBplf+0av//Hx/Cvqzlof86PEEAAP8/QD88QkIA/39/P/99f4N/f4RVqlV/v79/hImqVVWqVaqLoheUlH+/xMD/AP//f3//f//AvrsAAAD82woDAgH+/v71mQv9/fYXFhTy2ixFRUd+fn4vJgcnKCg3ODjspgapqan74ykqFwXumylWVlb+4hD9/c+7u7xnZ2loaGnMtSr3xw3u5G3bwzTW19eYmJiWl5nKysvp6Og8PDxQJwXJhif+/v4kCwNVV1jJshr385eWlpfwtwuGhof0oyvv2En39aj///9MRjpwRQxydXXXlCjy5Fj//wBVRw1JSk12v5vyAAAAgHRSTlNfoxj/1+YfkO0h////W/8Z/wyg/woD////Y+gJ//+XbgQECgsEAQIECP8G/wMDAQYDAk8ElAH/6wQEepYDBP8DAwsM/wECAv8A//wE///5//4E/v3+/wf//v8F//8ID/b/////Cwd0Dv8E//9K/vv/////r////zH///b//wH/r/uI2R0AAAbKSURBVHjatVmJX9pYEA4RElARb61WW2vv7bFt977vHd/TQCAGiAVsCyJe3VZdrdXtv74zD9BwSg6nFiu/Mt+b+WbmmxclcGa8+u3szP7mGe/8AcmR8xKAdf7j7QnLqkDFwrfuPaI3Hk94BjiPoMnGfwUwTa8RoO/ohipJ+CWpqiptkNEPG6oKvgCUvi9MJ6p2fHxc+4d4/SoAeR84kFOso4HylD975hEggI6MVCrZZBq+HYSFu/Cn1xShp3ebmwNzU2/sNnXMWEEGzt2niFN9FiHImBZeWXn5Or1GtiRe19LrScYiHO7f9wAgjndEAaysrPwTX7LZGvkvFHX6f/e4awAAHYIaS4kA7P6X0n0YV0xECfdzbjngIJtyqBrAXEMAS0MZlgqWOdnD2+AewIRPGpseoADiaxfu428yjH3ioPMRzsd191WUhyj2wAwG8G9DAOkhxlLXaD6NcA+N9hh+gIDGEgPNDMSHNGbsy3q3D/cUgQLS11grVEKHdoBDTNAo1pjubVzzWxaMMpbYxABO7RmKYwWlAqDrRY96kAMpUQ2ggYH0eoZpQa50/7DUU5/hFJrebGEAA0jMg+wZQAclwbRCcxNTizEVTPAMIAJItTCQxs4zoMR9AACDacObTQzE+zFBaunSz0rdxyidT6EAqk1M0+2ixZjaw+Gkrv6LOGWAp5j2brORgfj1/xjbK5e8AWCB3kIpJx2gAE5tQ/o6JmhPyuleAYC6FHUg3NQDIkE3ehpjlwGIAJJ/1xlYqrIgEiRdWqI9AOiQC7UKGbUADtEJ8AMAhcxoFjIxIyRLhyd3vJIMJGSCAdsYTWOCQpJYtRoAZu85BNBzCglZYsDOAA05ZPgT5LFLZhe5ab7Izeb4HaxnxXTaByZEMYCTJgbeJjFBSpvdxnGKzNhFABf+TzFBLLqzs3N0tLNT+xY94m440Os68NImZGncI7DzkhpaSKtbap932Oy7z6IbrUJGLdDGUvsd9uuuAO2EbK0vUz10hv7skhGAsQ+6AwDBWIUCMFqELH397XrdJrfRhgZFACUnHPCizHWIoJCdbDZvozRLheG398vL2SwpWwB0JyRzuCUXYeRcyJY62OoyApD/Pdy9nJYpTiEUsnCzkNkNz798sJ0h6Zedj4qcjAGEmpq4wV5RAB+30P8GHr+Y43K7KDoDQKhVyFr8Zz8I/6UyCPFzEIF1LmSvuxHwQcztGC87TRGHdkLW7vxs1M24PstTANULTbzj+Q+ogApRvL45Bnh4+4i1u5E1FNDyx11BQN5FBDfpPmD8Lm5MaTR8sV9sav6pgCQoc+cAJkikAwMDc3PD62/JJvFvc4EOivO72k0tCOCNSUs13uonG/0jwdoGLLjU5C/aTOR+u//lQSIJXO2mHGZBfTdt2GyQHoMM1VhYXa1NoHC0yN1tFbPA5Xwkj1+RSETB1zwO7sEazUTwqphwUZd70R/fttzzn+8x9qAqm6/IP0043OxK7gBqbs+7f0FI2+BUvE5AVhSQBD/6sZvSJVNccfoP43WCt7EB2DXb40GPADchMs3YcPp8AuH5tc4S5uIKRcpwfFj3X51AO/mifwB8hmWGT+sTom9XENxjAD3dk1WNJdfTVf/ZbUwQLo4m+AjwE2Mf0tUErRLBhtLz+XsieQQ5RYoFAZNUQDGctv4B6FBAil/b/Ifx3sZ9A/gSIuhzeOpCIk8wQXef+gawUAlr7L+puNiBsIC0wnNnvw+4DKBC4jx0+J4mxGdb6F+5RCId3XBKMFGRMCtjkzX/LKT0NOF6BdAhBiGN9U8J/7REq/Ab+JmiPGzgejSWrUm8FpYV7h8A1mIFAiHWf0AEUwEVOt2TXAKYZR5FpenP1ibcyUjvE6K3FOnwncF2KUN9KGEnsvPzX0JyrDyKAYyhxKP/kAVurBuABdcMxrazyyTBRgQZcTKELgfQQRkVDGS3aBE+svDSM+4nwCOQCqg02YN+9D9TohHNuZ8AFsQ0tjU2hgUUCpatRfCZAx0Wg0RxHz0cGgflIecjPpOMAWSGSYJDESienXHwGUDGAIIPMkQwmDqAvyn6ZoKj0mQeJHECzYAF4DcA2gxjSfSfCYObDu4C8GgcPv8LnSbw8OIxh879BRhHgBdcV6vXjgCveHDf8WEIjgVD+C/ItR3oiY8AfGTiZzMg/O/N8zKJQLl45i/JEQjTb3ENtSYxctHfKlrk84Z4EJeDu+DNpA5jCKWSdX6U6J1kc1Q83fXBpPbLBF3EDdHAnF8BgCUeVcxX6Hc48lUA6DnpZFQVx5d/uRKScxDlkAMfMtSpD3QAHeDKSKYYOFwtgG/2Pz2TGMuVxIIEAAAAAElFTkSuQmCC",
  ic35: "data:image/png;base64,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",
  ic36: "data:image/png;base64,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",
  ic37: "data:image/png;base64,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",
  ic38: "data:image/png;base64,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",
  ic39: "data:image/png;base64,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",
  ic40: "data:image/png;base64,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",
  ic41: "data:image/png;base64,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",
  ic42: "data:image/png;base64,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",
  ic43: "data:image/png;base64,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",
  ic44: "data:image/png;base64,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",
  ic45: "data:image/png;base64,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",
  ic46: "data:image/png;base64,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",
  ic47: "data:image/png;base64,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",
  ic48: "data:image/png;base64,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",
  ic49: "data:image/png;base64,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",
  ic50: "data:image/png;base64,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",
  ic51: "data:image/png;base64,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",
  ic52: "data:image/png;base64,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",
  ic53: "data:image/png;base64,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",
  ic54: "data:image/png;base64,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",
  ic55: "data:image/png;base64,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",
  ic56: "data:image/png;base64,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",
  ic57: "data:image/png;base64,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",
  ic58: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEVWJh4pcZaqrKwgU2yRaSyccUeioqHP0dDSpWVkRyFlXFixiUuTKzCfoqJbW17v6+3bMz21OkOamJxhYWHkL0Ll5urOQ0zrsOxZXFwcHyUuLTEHESEkkLYA/xn/DP8A/3jdsIRpfY5xuK24uMOz0sz1evXzyYU5OjpqarSVoXas1bQ/P38AAP8/SUI4VY0fv38ikcAA//9mM2ZEP0FAP0ZAPUN+foJ/f/9xjRx/qn9/hId/kex//79i18SAfoKwtsC9vcK//3+/xru3wL69wsL//wD/1Xz//6oAAAACkcYEAgT6+/z3tUgEjsQQiLb4tD0KOVEpKyz///85OTlqa22nqKpITE9LSlEEGCgrFgkSZofMiyiIiYntuWj6xGoSFBQFJjfJmEsnhrJUNhQRVnQPkbz9wlcpBQLQkzIWfKU1JBFHKQ2MZy4NS2ikeTZnSCrTOkbUpVTtrEkWc5d+fn70rjqwhDjjMDvq6exHR0hWV1ZydXMHLER1VSvlLTszNDVbOrZuAAAAgHRSTlP//w/9///8////8///ZA4e//+Snf9l/xRVEp7//wIBAv/rBRsSBf9PAwgLBAFQCQj/AQVdqv+DAgkG/w4EDf9+/wRt//8B/wMA//3////////+AgT+KVJg//////////3//////////////////////////wP//////vz//////Yu+O9IAAArHSURBVHjatVqHX+LaEg69CVjWdXu/e8vrvfcWQnKALHsfoPSiIKCAFFH0X38zc1IRJb7dnd+qoGG+M9/MfGdysoL4hU245/XqlwU4uz/EPSNQ46p4pn4hADe43/nrNrj/wZcAcMPytw8k6XrnkUrvPh8AEQ8ed5+cS2jnO1FR/Ln6+QC+dT8HdnZ3LsB5uUIQv94VxRhBqOonAqCD72KiuH1RBs+XHlcjDT+v/4ypOON/Vz8BQBXjcUwuZyfncSWUBGtgFJ4nUUr7Ov9rI3DHY+LuThbdp101poA9G/UqOZ6Kx+9U9dMA3MBONJxBdsA9+E8kMIg28lQ+3+bVJb58/vxnovjixf0BsHZ+ie7THvSPzjlEu0CpeAIQ34ri85cv4eIX945g70zc3b6G5D71uH6K5CQs1vZgKjKQipj7XhQZlGLpR+e0fCRfd8xhFNZsjtJPsWQh2R/ObpdDYbVgquo3wE4YS7PicTHF4l8xYmEuDKLs+YvR2X8SbyR9GSAWd8Mlv/mDW9z1Z8B/rqct30KQ8arJCgBRLoexZBHjjROKzkSsbXU7U9Zrx8pNwg7THF1ia8+j6u/Edwhx9sZZkj9i5UsVV82SWuUmDgPjEOG/a598vjYC1Eo/5haSi41luLwBwCtWqXlyeHUWAog7KVPVHbuW9NpRlISyTL1iUKblulZII0Q2+naF+NkB1Bj8I3ZyntfMWpYYiMLfKWZBJeitwmrUFFI29pZL4AoARIb8ijE/yVpPb1y9dy2RJCwg/K3C2LMCh3gbX0IQbBuL+/G1IWs2nrG12GhUcBUKozZJnjUQeMmanKcL/x6schUAuI9Hs3hNjsuaFj0tniXYyEMOEL7R1mXPUmKs+YxDhL/egzyqP1wCcIP712Eu+jWmh2501KjHvXO7TEMYTaOutC/Gag3U8Uw4GhV//MYO8I0Y36bk9ly4ZmYrd8Y4wZIg6BCV9EivJy1W/MmUtgfb8zwcNzSJA8TExztY+pWGKcqKkc9mj7wvfK/eL0AZQkIeN+feiFlXQVdC3xFPmXk0rp6ZAGexjzucHcYUPW06wSD+8LeQL1iSZXlYl6RFpL/o4Grath6k65uQrYLnKYqHaAUQH51z8q1Nqxc+7i3H6D4lj1s+8OytViPHFC9jTWMXMhqwWWvkpPLX4gcT4IP4owzoWpNZQm4yLQTWAHqq6J4MSKpP9o/6XeApV2g2zeWYis7SUua/doDvM1KaMbuw8eSxJgTgKxJACr6qwI6vun9U7R8jqcwW9BoAW7tq64L2ykn5V8C+TADjFoQQru7vQxCYiB5TLNWq0boC4BFFYBdj2rqYC9S4DgEUqzJlQZ7kpfzkCBCqvkPURMY3DItmsdsiAEIV+86baDdQ7cG3V8h3S5SEQV0q9xFgfz+E5dt4xmwU3QHA7JsWY23evwIEAL7yA4ggJQ+Aew5wNCHpaEBF2Le623Ng1jUsg9HqpbwvCOvuQ6kWCaB0AoV6tH8E/yYL6mqSDdvSCOC3/7oBYLlEYQ1afb47KBIzofoRJtkEoCxw3RglVgGsiMDaBWn6bPgVLDultQCV6dgCcAQA5Q4l2lYcDgA0/5KvxN2mDIChBkBJ6OclAWop56k56wPLYAjyGZ5L0gn5lXkMQwqm1AVl2udZjuSlTvAE92/bFucAYCRJHT980tfS2eERaADH6B1yAC+Ff1ehrAo2jpwBZMKwvKrhmeMgHnZaF8QC1KKDMSJixdW8H0Cb7zAhKP1xSjPwXcWKlUGype5kMvGC/w78BjvDUzN03hEASij4D5ZSFpMnh1K/NZaRE+n4+PiQV0GqFYFtrGCOMk4AqIxgdbj8sUZOC5fubY2HHIE3IWhgaliEPveg0ugK6QSgkMPltUpg8nBYrfYnvlBHEoIkeNVFHraDej1CVZwqQVpyLn2OcgaQwE7uePv9rs93Egp1OnzJ4SIv2dJR0NsfUs6Ru2Idu82U07UAmKv2pXTDjiPUC+Mx0AaRIYNj7JIWhCC1teHCUQRYDwWr605HEIQwUo75aLX05m61aBbAEAoJbeJzRhHecV/yYi1jNiPVqiZ7Re+i6+3z11Xv4qQbLA1LkOZ0W3HeB3w/cJEiZf0k1VpHtybYBtKhdwDvcOeH6LyDIlQwpdmhmvJxoonNMA8kA2UOgL3QGhglGsQW5tYtlupYqfcoU7o9ggDms2QyABX5SlOkI3B0KNAMmQ/RNClAv+WrJdC9CnOcZGp4PC/IBJJJjEDT7ZQc6Uj5ja3TrQ0aUw+FrdPTDYDwylVgq6A4jgCLAQi6Rv/JZJmIRogWbp2+B1ebpxsoFILvdLr5EF4u5CIgNpjTJCtaAAfkP3nASe/LQwQQth5cTTdx4cLD082rKwSoD4pVqKOa8xworFDWAwD7vYZQIoDN6XR6CjRtbV5NIQJY+wIq9hCmT55mRxShYF8kTbugTh6grgkbm9OrB5tg0ytkCEW1NS4aeuQsBx7JEgAZ3qAs3nsxtRunD4CmK7BTSkYd9o0WL1SHFDVRiS6SyWWEcqRIxbmFCMDPA8N/qhXSBc8JRayglajN4B7upISbPJYnhDDl6xeC1CIQW8UxRcsZ4PZPyEK1KJ/wGKZTXqz1IJ9oBgTgKMlwV7McwD8OoKVnMMjACFwkhI1T6gDyz0c+2DOYQzVFkbhIzkz//rKU5Q0RxlGex/BQ418bm0iyFUdSgVeU/csVBBH5cRCAxRYpDwJfvzZxcADmbMusVZYY8mekc5S9jJQJ0lZzwmVUCOr3bnzfHLG1ZUoHDyBDc3t+A34ExCQsuDdCqAeLQ1q+vjG7KAm33oDoN8eYAn9ylUEu8hG+6BPif6jP3Sm6SWnQEdkdEfBNlVWWUmDaHABKfNzu+wayOXfDzy4BrKcIAKBIZyv9B85xa+B3tK2WObXSD+i0Xs1JknGeCK8OIHCNAzF3OU7p9wwaDEVwZ5IVUyeyhs+ZhaxZGHuZ85Iy2dfCoAjYWgAYzGwAc+nc8A9FJJ0Mdd71DtM7wYt72hoA5QbALAMaemD6hyTrI4x2d5XSAQQNILHmKEFhPWsEfpq95gevr/V5RRt5NbfGNwedrB062AGSgbk5QfoDeG4l4IzHV87v2wiglMdOvhuAH7IggH+pvch+NaM6kjQJNeLgmYA9s8yP+9YmuXejkQMHB/5AQK9UGuaMPGtMIcBTpihOABq3KYUWUBYj8nL/ehPATCZJOXb3WUXCLNNw8i6jw/OQUUc8GOizS3bn6Kg/KKCb2DsBkjM8gO5rq9cAFng8lbhLTc2ZaNWOv2QX2vELPwiAr9IhqTXJPQfYU1cDwAU56ek6gACOWxpJFMegTIMXHZMRgLj31W07GjPH0jvyAAOxLBsRoFCkaXTkAN+Lj28AMOPxUqO8YmhZNghhYkpRUZc6vLNYcSh4rQHwDQduks9na/zPIAveosxPGsbDEh2J8CpFgEfi4+Uk14wkNJ9V1pURIkBDv5f1e028AanpFHuQouUqqngKhjVgz8z6D9YY6t5kEolEvN1uF0dWT6PX6zXgW2VVmZYrOdPKkjPLk634Q+YXNw5mP6+dR7UHLfz5wVls5yKbzeKXI7uwXLryQ/5tt3vpKZT7o9v98ZPM/Lz7Y1y1PwH53Kb+zXjYJehP0dRPtL2v1Bf04o8/icfd//m//3eOxV7aF20+cf/uneX3/wN2eXLgbBZ4QQAAAABJRU5ErkJggg==",
  ic59: "data:image/png;base64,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",
  ic60: "data:image/png;base64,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",
  ic61: "data:image/png;base64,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",
  ic62: "data:image/png;base64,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",
  ic63: "data:image/png;base64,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",
  ic64: "data:image/png;base64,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",
  ic65: "data:image/png;base64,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",
  ic66: "data:image/png;base64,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",
  ic67: "data:image/png;base64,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",
  ic68: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAMAAADVRocKAAABgFBMVEVhYGPan5JaWVtaKChijrCmp6kjISPk5egpbaIYGhwjOE2enqKeY13ncnfm5uiUlpmctc6tx9pZWltKkciio6ZiYmTl3dkZGhs0Rlfz06uki3Bcc4hSRjsjIyVqnJ0xamqzsdCs3drOztPZkXrbp7EA//+ybWLSfocmOWVZMGV/f/9///+tzK05OkE6PEIfXz82hL5AP0FRZZllreGwTp2Guc24u8L/AADKrM7//wA/QkUAf/8xhcEA/wBAPkVVAKpfXz9/f4J9gYSBOju/P3+VN0O/fz+AXDy9wbuJwti+wML/fwD/f3//f9//qlX/2kjU1KoAAAACAQP39fX+/v7s6uwlJScPGCgVFRZlm8hros1Zm80xdalLS03T2eYpKSn2hIn4yJj81as6XHX5fIN+fn41NTdTVVdJSUqJiYqFmrYtFhOqqarS1NZnaGv2zKMCAgMbQmH1aHBPepzb4upPe6FRNy/My8zvu4uUlZe4urjKyswpKVSVlZUDAwYbQF1eYiKoAAAAgHRSTlP1/wr+/PT0IP8f+lr//12e//+e/yVd+aP3///++F4dBBQLof8IAQj/FAcCAxZolwj/5wgIBUyaARABWAL/AZMDCJRT/wT/BP95XZMCAggDBwYA/P8E//7+/f/+/v92/wb//////wP9/vz8//4F//n/yv///////v7//QsMBgd2/1GH91IAAAtzSURBVHjatVoHY9pYEn4SKnQwobnEcfr2273d293rvdf39CSDcbAhlgADIrEJNhAuf/1mnkTH2Mly4wCizadv+ogQ+gPlp7e8T95LG4fbcNCafenf/9ooAKcheJCHtgeGL2yUAUo8osP9yQmV38qjP1C+YQCecgnJxLnPgP540wx4gzFmublcKpX6VSoRofs236yJLCakgGKFtZROH2wQ4BOqMubs5jU2lsNXZLMM0ozVVcWT/LvwIXAhmwPg8Icaj0DuHR2VgsGXYWBBKNc3xWDEXUC4VIogpdK94PHxayBxMBpszsnpOmNaeFdRikfFe78IBo+Bgwvp992mAOy6cC5gXF4qynHwOAgUdPqnv28qDzKMNff8CNLCL8FIGrOy9OHGTAQ+iFZ3iOXnw+tjsJGWoKNNAQwgjzudalWSdnaiTUAIH79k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",
  ic69: "data:image/png;base64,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",
  ic70: "data:image/png;base64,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",
  ic71: "data:image/png;base64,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",
  ic72: "data:image/png;base64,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",
  ic73: "data:image/png;base64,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",
  ic74: "data:image/png;base64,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",
  ic75: "data:image/png;base64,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"
};
