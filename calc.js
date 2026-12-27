(function () {
  // Small expression parser (no eval): + - × ÷ ( ) and phone-style % (200+10% = 220, 200×10% = 20).
  function evaluate(src) {
    const t = src.match(/\d*\.?\d+\.?|[-+×÷()%]/g) || [];
    let i = 0;
    function factor() {
      if (t[i] === "-") { i++; const f = factor(); return { v: -f.v, pct: f.pct }; }
      let v;
      if (t[i] === "(") { i++; v = sum(); if (t[i] === ")") i++; }
      else { v = parseFloat(t[i++]); if (isNaN(v)) throw new Error("bad"); }
      let pct = false;
      while (t[i] === "%") { i++; v /= 100; pct = true; }
      return { v, pct };
    }
    function term() {
      let a = factor();
      while (t[i] === "×" || t[i] === "÷" || t[i] === "(") {
        const op = t[i] === "(" ? "×" : t[i++], b = factor();
        a = { v: op === "×" ? a.v * b.v : a.v / b.v, pct: false };
      }
      return a;
    }
    function sum() {
      let v = term().v;
      while (t[i] === "+" || t[i] === "-") {
        const op = t[i++], b = term(), x = b.pct ? v * b.v : b.v;
        v = op === "+" ? v + x : v - x;
      }
      return v;
    }
    const r = sum();
    if (i < t.length || !isFinite(r)) throw new Error("bad");
    return Math.round(r * 1e8) / 1e8;
  }
  const show = (v) => v.toLocaleString("en-US", { maximumFractionDigits: 8 });
  window.MasroufatCalc = function ({ ar, theme, onUse }) {
    const h = React.createElement;
    const [ex, setEx] = React.useState("");
    const [open, setOpen] = React.useState(false);
    const [done, setDone] = React.useState(false);
    const [hist, setHist] = React.useState(() => { try { return JSON.parse(localStorage.getItem("masroufat-calc") || "[]"); } catch (e) { return []; } });
    const keep = (list) => { setHist(list); try { localStorage.setItem("masroufat-calc", JSON.stringify(list)); } catch (e) {} };
    let preview = null;
    try { if (ex) preview = evaluate(ex); } catch (e) {}
    const press = (k) => {
      if (k === "C") { setEx(""); setDone(false); return; }
      if (k === "⌫") { setEx(ex.slice(0, -1)); setDone(false); return; }
      if (k === "=") {
        if (preview === null) return;
        const res = String(preview);
        keep([{ ex, res }, ...hist].slice(0, 10)); setEx(res); setDone(true); return;
      }
      const isOp = "+-×÷".includes(k), digit = /[\d.]/.test(k);
      let next = done && digit ? "" : ex;
      if (k === "( )") {
        const open = (next.match(/\(/g) || []).length - (next.match(/\)/g) || []).length;
        k = open > 0 && /[\d)%]$/.test(next) ? ")" : "(";
      }
      if (isOp && /[-+×÷]$/.test(next)) next = next.slice(0, -1);
      if (isOp && !next && k !== "-") return;
      if (k === "." && /\.\d*$/.test(next)) return;
      setEx(next + k); setDone(false);
    };
    const keys = ["C", "( )", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+", "00", "0", ".", "="];
    const isOp = (k) => "+-×÷".includes(k);
    const history = h("div", { style: { marginTop: 12, height: 311, overflowY: "auto", borderRadius: 16, background: "#F4F5F9", padding: "8px 12px", boxSizing: "border-box" } },
      hist.length === 0 ? h("div", { style: { textAlign: "center", color: "#8A90A0", fontSize: 13, paddingTop: 30 } }, ar ? "مفيش عمليات لسه" : "No sums yet")
        : [h("button", { key: "clear", onClick: () => keep([]), style: { border: "none", background: "none", color: "#C9372C", fontFamily: "inherit", fontWeight: 800 } }, ar ? "مسح السجل" : "Clear"),
          ...hist.map((x, i) => h("button", { key: i, dir: "ltr", onClick: () => { setEx(x.res); setDone(true); setOpen(false); }, style: { display: "block", width: "100%", textAlign: "right", border: "none", borderBottom: "1px solid #E4E7ED", background: "none", padding: "9px 0", fontSize: 15, color: "#1F2233" } }, x.ex + " = " + show(+x.res)))],
      h("button", { onClick: () => setOpen(false), style: { display: "block", margin: "10px auto 0", border: "none", borderRadius: 12, padding: "8px 18px", background: "#1C1F30", color: "#fff", fontFamily: "inherit", fontWeight: 800 } }, ar ? "رجوع للأرقام" : "Back to keypad"));
    return h("div", null,
      h("div", { style: { marginTop: 10, background: theme.to, borderRadius: 24, padding: 12 } },
        h("div", { dir: "ltr", style: { borderRadius: 18, border: "1px solid rgba(255,255,255,0.14)", padding: "10px 14px", color: "#fff", textAlign: "right", background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` } },
          h("div", { style: { minHeight: 22, fontSize: 15, opacity: 0.7, wordBreak: "break-all" } }, ex && !done ? ex : ""),
          h("div", { style: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 } },
            h("div", { style: { fontSize: 32, fontWeight: 800, color: theme.gaugeDark, wordBreak: "break-all" } }, preview !== null ? show(preview) : ex ? "…" : "0"))),
        open ? history : h("div", { dir: "ltr", style: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 9, marginTop: 12, paddingBottom: 4 } },
          [...keys.map((k) => h("button", { key: k, onClick: () => press(k), style: { height: 46, borderRadius: 14, border: "none", boxShadow: "0 4px 0 rgba(0,0,0,0.3)", fontFamily: "inherit", fontSize: 20, fontWeight: 800, padding: 0, background: k === "=" ? "#2E9E62" : isOp(k) ? theme.gaugeDark : "#F4F5F9", color: k === "=" || isOp(k) ? "#fff" : k === "C" ? "#C9372C" : "#1F2233" } }, k === "-" ? "−" : k)), h("button", { key: "hist", onClick: () => setOpen(!open), "aria-label": ar ? "السجل" : "History", style: { gridColumn: "span 2", height: 40, borderRadius: 14, border: "1px solid rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.1)", color: "#fff", fontFamily: "inherit", fontSize: 14, fontWeight: 800 } }, "🕘 " + (open ? (ar ? "رجوع للأرقام" : "Keypad") : (ar ? "السجل" : "History"))), h("button", { key: "del", onClick: () => press("⌫"), "aria-label": ar ? "مسح رقم" : "Backspace", style: { gridColumn: "span 2", height: 40, borderRadius: 14, border: "1px solid rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.1)", color: "#fff", fontFamily: "inherit", fontSize: 14, fontWeight: 800 } }, "⌫")]),
      ),
      onUse && h("button", { disabled: !(preview > 0), onClick: () => onUse(Math.round(preview * 100) / 100), style: { width: "100%", marginTop: 10, padding: 12, borderRadius: 14, border: "none", background: theme.accent, color: "#fff", fontFamily: "inherit", fontWeight: 800, fontSize: 15, opacity: preview > 0 ? 1 : 0.5 } }, ar ? "استخدم الناتج كمبلغ" : "Use as amount"));
  };
})();
