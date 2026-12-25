window.MasroufatReport = async function (d) {
  const W = 1240, H = 1754, M = 80, ar = d.ar, pages = [];
  const L = ar ? W - M : M, R = ar ? M : W - M;
  const money = (n) => Math.round(n).toLocaleString("en-US") + " " + d.currency;
  if (document.fonts) await document.fonts.ready;
  let c, g, y;
  const text = (s, x, yy, size, color, weight, align) => {
    g.font = (weight || 500) + " " + size + "px Cairo, Tajawal, Arial, sans-serif";
    g.fillStyle = color; g.direction = ar && /[\u0600-\u06FF]/.test(s) ? "rtl" : "ltr";
    g.textAlign = align || (ar ? "right" : "left");
    g.fillText(s, x, yy);
  };
  const end = ar ? "left" : "right";
  const box = (x, yy, w, h, color) => { g.fillStyle = color; g.fillRect(x, yy, w, h); };
  const page = () => {
    c = document.createElement("canvas"); c.width = W; c.height = H; g = c.getContext("2d");
    box(0, 0, W, H, "#fff"); pages.push(c); y = M;
  };
  const room = (h) => { if (y + h > H - 100) page(); };
  page();
  box(0, 0, W, 230, "#1C1F30"); box(0, 230, W, 10, "#FF8A2A");
  text(ar ? "التقرير المالي الشهري" : "Monthly Financial Report", L, 105, 52, "#fff", 800);
  text(d.title + "  |  " + d.range, L, 175, 30, "#FFB066", 700);
  y = 290;
  const cards = [[ar ? "الدخل" : "Income", d.income, "#1E8E5A"], [ar ? "المصروف" : "Expenses", d.expense, "#C9372C"], [ar ? "صافي الشهر" : "Net", d.income - d.expense, "#1C1F30"]];
  const cw = (W - 2 * M - 40) / 3;
  cards.forEach((k, i) => {
    const x = ar ? W - M - cw - i * (cw + 20) : M + i * (cw + 20);
    box(x, y, cw, 150, "#F3F5F9");
    text(k[0], x + cw / 2, y + 55, 28, "#5B6072", 700, "center");
    text(money(k[1]), x + cw / 2, y + 112, 36, k[2], 800, "center");
  });
  y += 220;
  const head = (s) => { room(120); text(s, L, y, 34, "#1C1F30", 800); box(M, y + 18, W - 2 * M, 3, "#FF8A2A"); y += 72; };
  head(ar ? "المصروفات حسب الفئة" : "Spending by category");
  d.categories.forEach((k) => {
    room(70);
    const share = d.expense ? k.total / d.expense : 0, w = 420 * share;
    text(k.name, L, y, 28, "#1F2233", 700);
    box(410, y - 18, 420, 16, "#ECEDF2"); box(ar ? 830 - w : 410, y - 18, w, 16, "#E8701A");
    text(money(k.total) + "  (" + Math.round(share * 100) + "%)", R, y, 26, "#1F2233", 700, end);
    y += 56;
  });
  y += 40;
  head(ar ? "تفاصيل المعاملات" : "Transactions");
  d.rows.forEach((r, i) => {
    room(56);
    if (i % 2 === 0) box(M, y - 34, W - 2 * M, 52, "#F7F8FB");
    text(r.date, L, y, 24, "#5B6072");
    let label = r.name + (r.note ? " - " + r.note : "");
    g.font = "500 26px Cairo, Arial";
    if (g.measureText(label).width > 620) { while (g.measureText(label + "…").width > 620) label = label.slice(0, -1); label += "…"; }
    text(label, ar ? W - M - 190 : M + 190, y, 26, "#1F2233");
    text((r.inc ? "+" : "-") + money(r.amount), R, y, 26, r.inc ? "#1E8E5A" : "#C9372C", 700, end);
    y += 52;
  });
  if (!d.rows.length) text(ar ? "لا توجد معاملات في هذا الشهر" : "No transactions this month", W / 2, y, 28, "#5B6072", 500, "center");
  pages.forEach((p, i) => { c = p; g = p.getContext("2d"); text((i + 1) + " / " + pages.length, W / 2, H - 45, 22, "#8A90A0", 500, "center"); });

  const enc = new TextEncoder(), parts = [], offs = [];
  let len = 0;
  const put = (v) => { const b = typeof v === "string" ? enc.encode(v) : v; parts.push(b); len += b.length; };
  const obj = (n, dict, stream) => {
    offs[n] = len; put(n + " 0 obj\n" + dict + "\n");
    if (stream) { put("stream\n"); put(stream); put("\nendstream\n"); }
    put("endobj\n");
  };
  put("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Count " + pages.length + " /Kids [" + pages.map((_, i) => 3 + i * 3 + " 0 R").join(" ") + "] >>");
  pages.forEach((p, i) => {
    const n = 3 + i * 3;
    const jpg = Uint8Array.from(atob(p.toDataURL("image/jpeg", 0.92).split(",")[1]), (ch) => ch.charCodeAt(0));
    const draw = "q 595 0 0 842 0 0 cm /I Do Q";
    obj(n, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I " + (n + 2) + " 0 R >> >> /Contents " + (n + 1) + " 0 R >>");
    obj(n + 1, "<< /Length " + draw.length + " >>", draw);
    obj(n + 2, "<< /Type /XObject /Subtype /Image /Width " + W + " /Height " + H + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>", jpg);
  });
  const xref = len, total = 3 + pages.length * 3;
  put("xref\n0 " + total + "\n0000000000 65535 f \n");
  for (let n = 1; n < total; n++) put(String(offs[n]).padStart(10, "0") + " 00000 n \n");
  put("trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(parts, { type: "application/pdf" }));
  a.download = "masroufat-" + d.file + ".pdf";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
