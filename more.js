// Unpaid commitments due within 3 days (or late). "late" gets its own key so the dot comes back once it is overdue.
window.MasroufatDue = function (commits, start, today) {
  return commits.filter((c) => !c.paid.includes(start) && !(c.total && c.paid.length >= c.total)).map((c) => {
    let due = start.slice(0, 8) + String(Math.min(c.day, 28)).padStart(2, "0");
    if (due < start) { const d = new Date(start.slice(0, 7) + "-01T12:00:00"); d.setMonth(d.getMonth() + 1); due = d.toISOString().slice(0, 8) + due.slice(8); }
    const left = Math.round((new Date(due) - new Date(today)) / 864e5);
    return left <= 3 ? c.id + "|" + due + (left < 0 ? "|late" : "") : null;
  }).filter(Boolean);
};
window.MasroufatMore = function (p) {
  const h = React.createElement, ar = p.ar, T = (a, e) => (ar ? a : e);
  const [page, setPage] = React.useState(null);
  const [f, setF] = React.useState({});
  const [sure, setSure] = React.useState(null);
  const n = (v) => Math.round(v).toLocaleString("en-US");
  const open = (k) => { setPage(k); setF({}); setSure(null); };
  React.useEffect(() => { if (page === "commits" && p.alerts.length) p.markSeen(p.alerts); }, [page, p.alerts.join()]);
  const key = p.period.start, data = p.data;
  const input = (k, ph, type) => h("input", { placeholder: ph, type: type || "text", inputMode: type === "number" ? "decimal" : undefined, value: f[k] || "", onChange: (e) => setF({ ...f, [k]: e.target.value }), style: { flex: 1, minWidth: 0, width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 12, border: "1px solid #E3E6EE", fontFamily: "inherit", fontSize: 14 } });
  const btn = (label, onClick, bg, color, extra) => h("button", { onClick, style: { border: "none", borderRadius: 10, padding: "6px 10px", background: bg || "#F3F5F9", color: color || "#1F2233", fontFamily: "inherit", fontWeight: 800, fontSize: 12, cursor: "pointer", ...extra } }, label);
  const dark = (label, value, sub) => h("div", { style: { flex: 1, minWidth: 0, background: `linear-gradient(135deg, ${p.theme.from}, ${p.theme.to})`, color: "#fff", borderRadius: 16, padding: 12, textAlign: "center" } }, h("div", { style: { fontSize: 12 } }, label), h("div", { style: { fontSize: 26, fontWeight: 800, color: p.theme.gaugeDark } }, value), sub && h("div", { style: { fontSize: 11, opacity: 0.85 } }, sub));
  const row = (id, icon, name, sub, value, actions, alert) => h("div", { key: id, style: { display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F0F1F5" } },
    h("span", { style: { fontSize: 22 } }, icon),
    h("div", { style: { flex: 1, minWidth: 0 } }, h("div", { style: { fontSize: 13, fontWeight: 800 } }, name), h("div", { style: { fontSize: 11, color: alert ? "#C9372C" : "#8A90A0" } }, sub)),
    h("div", { style: { textAlign: "end" } }, h("div", { style: { fontSize: 14, fontWeight: 800 } }, value), h("div", { style: { display: "flex", gap: 4, justifyContent: "flex-end", marginTop: 3 } }, actions)));
  const remove = (list, id) => btn(sure === id ? T("تأكيد الحذف", "Confirm") : "🗑", () => { if (sure !== id) return setSure(id); p.save({ ...data, [list]: data[list].filter((x) => x.id !== id) }); }, sure === id ? "#C9372C" : undefined, sure === id ? "#fff" : undefined);
  const empty = (s) => h("div", { style: { textAlign: "center", color: "#8A90A0", fontSize: 13, padding: 16 } }, s);
  const submit = (label, onClick) => btn(label, onClick, p.theme.accent, "#fff", { width: "100%", padding: 12, fontSize: 14, marginTop: 8 });

  function commits() {
    const list = data.commits.map((c) => {
      const paid = c.paid.includes(key);
      let due = key.slice(0, 8) + String(Math.min(c.day, 28)).padStart(2, "0");
      if (due < key) { const d = new Date(key.slice(0, 7) + "-01T12:00:00"); d.setMonth(d.getMonth() + 1); due = d.toISOString().slice(0, 8) + due.slice(8); }
      const left = Math.round((new Date(due) - new Date(p.today)) / 864e5);
      return { ...c, isPaid: paid, left, finished: c.total && c.paid.length >= c.total && !paid };
    }).sort((a, b) => a.left - b.left);
    const need = list.filter((c) => !c.isPaid && !c.finished).reduce((s, c) => s + c.amount, 0);
    const add = () => { const amount = +f.amount, day = Math.round(+f.day); if (!f.name || !(amount > 0) || !(day >= 1 && day <= 31)) return; p.save({ ...data, commits: [...data.commits, { id: "c" + Date.now(), name: f.name, amount, day, total: Math.round(+f.total) || 0, paid: [] }] }); setF({}); };
    return [
      dark(T("مطلوب دفعه الشهر ده", "Still to pay this month"), p.currency + " " + n(need), T("المتاح بعد الالتزامات: ", "Free after commitments: ") + n(p.balance - need)),
      list.length ? list.map((c) => row(c.id, c.total ? "📱" : "🏠", c.name,
        c.finished ? T("خلصت كل الأقساط", "All instalments paid") : T("يوم ", "Day ") + c.day + (c.total ? " · " + c.paid.length + "/" + c.total : "") + (!c.isPaid && c.left < 0 ? T(" · متأخر", " · overdue") : !c.isPaid && c.left <= 3 ? T(" · قرّب", " · soon") : ""),
        n(c.amount), [c.finished ? null : btn(c.isPaid ? T("✓ مدفوع", "✓ Paid") : T("ادفع", "Pay"), () => p.togglePay(c), c.isPaid ? "#E4F5EC" : "#1E8E5A", c.isPaid ? "#1E8E5A" : "#fff"), remove("commits", c.id)], !c.isPaid && !c.finished && c.left <= 3)) : empty(T("ضيف الإيجار أو قسط أو جمعية", "Add rent, an instalment or a savings circle")),
      h("div", { style: { marginTop: 12 } }, input("name", T("الاسم (إيجار، قسط، جمعية)", "Name")), h("div", { style: { display: "flex", gap: 6, marginTop: 6 } }, input("amount", T("المبلغ", "Amount"), "number"), input("day", T("يوم الدفع", "Due day"), "number"), input("total", T("الأقساط", "Count"), "number")), submit(T("+ إضافة التزام", "+ Add"), add))
    ];
  }
  function debts() {
    const sum = (mine) => data.debts.filter((d) => d.mine === mine).reduce((s, d) => s + d.amount, 0);
    const mine = f.mine !== false;
    const add = () => { const amount = +f.amount; if (!f.name || !(amount > 0)) return; p.save({ ...data, debts: [...data.debts, { id: "d" + Date.now(), name: f.name, amount, mine, date: p.today }] }); setF({}); };
    const remind = (d) => { const msg = T(`أهلاً ${d.name}، بفكرك بمبلغ ${n(d.amount)} ${p.currency}. شكراً`, `Hi ${d.name}, a reminder about ${n(d.amount)} ${p.currency}. Thanks`); if (navigator.share) navigator.share({ text: msg }).catch(() => {}); else window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank"); };
    return [
      h("div", { style: { display: "flex", gap: 8 } }, dark(T("ليك عند الناس", "Owed to you"), n(sum(true))), dark(T("عليك للناس", "You owe"), n(sum(false)))),
      data.debts.length ? data.debts.map((d) => row(d.id, "👤", d.name, (d.mine ? T("ليك", "Owes you") : T("عليك", "You owe")) + " · " + d.date, n(d.amount), [d.mine && btn(T("ذكّر", "Remind"), () => remind(d)), remove("debts", d.id)])) : empty(T("مفيش سلف متسجلة", "Nothing recorded")),
      h("div", { style: { marginTop: 12 } },
        h("div", { style: { display: "flex", gap: 6, marginBottom: 6 } }, [true, false].map((v) => h("button", { key: String(v), onClick: () => setF({ ...f, mine: v }), style: { flex: 1, padding: 9, borderRadius: 12, fontFamily: "inherit", fontWeight: 800, border: `2px solid ${mine === v ? p.theme.accent : "#E3E6EE"}`, background: "#fff" } }, v ? T("ليا", "Owed to me") : T("عليا", "I owe")))),
        h("div", { style: { display: "flex", gap: 6 } }, input("name", T("الاسم", "Name")), input("amount", T("المبلغ", "Amount"), "number")), submit(T("+ إضافة", "+ Add"), add),
        h("div", { style: { fontSize: 11, color: "#8A90A0", marginTop: 6 } }, T("السلف هنا للمتابعة بس، ومش بتغيّر الرصيد. لما تتسدد امسحها.", "Tracking only; the balance is not changed. Delete once settled."))),
    ];
  }
  function advisor() {
    const day = 864e5, start = new Date(key), elapsed = Math.max(1, Math.round((new Date(p.today) - start) / day) + 1);
    const spent = p.now.expense, days = Math.max(1, p.days || 1);
    if (!spent) return [empty(T("سجّل مصاريفك الأول علشان أقدر أحلّلها", "Record some expenses first"))];
    // Commitments are one-off payments, so they are left out of the daily rate and reserved up front instead.
    const fixed = p.now.rows.filter((r) => !r.inc && /^c\d+-/.test(r.id)).reduce((s, r) => s + r.amount, 0);
    const reserved = data.commits.filter((c) => !c.paid.includes(key) && !(c.total && c.paid.length >= c.total)).reduce((s, c) => s + c.amount, 0);
    const free = p.balance - reserved;
    const rate = (spent - fixed) / elapsed, lasts = rate > 0 ? Math.max(0, Math.floor(free / rate)) : days;
    const short = lasts < days;
    const out = new Date(new Date(p.today).getTime() + lasts * day).toLocaleDateString(ar ? "ar-EG-u-nu-latn" : "en-GB", { day: "numeric", month: "long" });
    const prevEnd = new Date(new Date(p.prevStart).getTime() + elapsed * day).toISOString().slice(0, 10);
    const before = {};
    p.prev.rows.filter((r) => !r.inc && r.date < prevEnd).forEach((r) => { before[r.name] = (before[r.name] || 0) + r.amount; });
    const up = p.now.categories.filter((c) => before[c.name] && c.total > before[c.name]).sort((a, b) => b.total - before[b.name] - (a.total - before[a.name]))[0];
    const top = p.now.categories[0];
    return [
      dark(T("لو كملت بنفس المعدل", "At this pace"), short ? T("هتخلص يوم ", "Runs out ") + out : T("هتكفي للراتب", "You will make it"), (short ? T(`قبل الراتب بـ ${days - lasts} يوم`, `${days - lasts} days before payday`) : T("وهيفضل حوالي ", "About left: ") + n(free - rate * days)) + (elapsed < 5 ? T(" · تقدير مبدئي", " · early estimate") : "")),
      up && row("up", "📈", T(up.name + " زاد", up.name + " is up"), T("عن نفس المدة من الشهر اللي فات", "vs same days last month"), "+" + Math.round((up.total / before[up.name] - 1) * 100) + "%", []),
      top && row("top", "🏷️", T("أكبر بند", "Biggest category"), top.name, n(top.total), []),
      row("avg", "📅", T("متوسط صرفك اليومي", "Daily average"), T("من أول الشهر", "Since payday"), n(rate), []),
      row("tip", "💡", T("نصيحة", "Tip"), T("خلي صرفك اليومي في حدود", "Keep daily spending within"), n(Math.max(0, free / days)), [])
    ];
  }
  const items = [["commits", "🧾", T("التزاماتي", "Commitments"), T("إيجار وأقساط وجمعيات", "Rent and instalments")], ["debts", "🤝", T("السلف والديون", "Debts"), T("ليك وعليك", "Owed and owing")], ["advisor", "💡", T("مستشار المصاريف", "Advisor"), T("توقع آخر الشهر", "Month-end forecast")]];
  const close = () => (page ? open(null) : p.onClose());
  const title = page ? items.find((i) => i[0] === page)[2] : T("المزيد", "More");
  return h("div", { onClick: p.onClose, style: { position: "fixed", inset: 0, zIndex: 40, background: "rgba(20,26,38,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 } },
    h("div", { onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 340, maxHeight: "82vh", overflowY: "auto", overscrollBehavior: "contain", background: "#fff", borderRadius: 22, padding: "0 16px 16px", color: "#1F2233", textAlign: "start" } },
      h("div", { style: { position: "sticky", top: 0, zIndex: 2, background: "#fff", display: "flex", direction: "ltr", flexDirection: ar ? "row-reverse" : "row", alignItems: "center", padding: "14px 0 10px" } },
        h("button", { onClick: close, "aria-label": T("إغلاق", "Close"), style: { width: 34, height: 34, borderRadius: 12, border: "none", background: "#F3F5F9", fontSize: 16, fontWeight: 700, padding: 0 } }, "✕"),
        h("div", { style: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: 800 } }, title),
        h("div", { style: { width: 34 } })),
      page === null ? items.map(([k, icon, name, sub]) => h("button", { key: k, onClick: () => open(k), style: { display: "flex", gap: 12, alignItems: "center", width: "100%", marginTop: 8, padding: 14, borderRadius: 16, border: "none", background: "#F3F5F9", fontFamily: "inherit", color: "#1F2233", textAlign: "start" } }, h("span", { style: { fontSize: 28, position: "relative" } }, icon, k === "commits" && p.alerts.length > 0 && p.dot), h("span", { style: { flex: 1 } }, h("span", { style: { display: "block", fontWeight: 800, fontSize: 14 } }, name), h("span", { style: { display: "block", fontSize: 11, color: "#8A90A0" } }, sub))))
        : h(React.Fragment, null, ...(page === "commits" ? commits() : page === "debts" ? debts() : advisor()))));
};
