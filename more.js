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
  const [hist, setHist] = React.useState(null);
  const n = (v) => Math.round(v).toLocaleString("en-US");
  const open = (k) => { setPage(k); setF({}); setSure(null); setHist(null); };
  React.useEffect(() => { if (page === "advisor" && p.news.length) p.markSeen(p.news); }, [page, p.news.join()]);
  React.useEffect(() => { if (page === "commits" && p.alerts.length) p.markSeen(p.alerts); }, [page]);
  const key = p.period.start, data = p.data;
  const input = (k, ph, type) => h("input", { placeholder: ph, type: type || "text", inputMode: type === "number" ? "decimal" : undefined, value: f[k] || "", onChange: (e) => setF({ ...f, [k]: e.target.value }), style: { flex: 1, minWidth: 0, width: "100%", boxSizing: "border-box", padding: 11, borderRadius: 12, border: "1px solid #E3E6EE", fontFamily: "inherit", fontSize: 14 } });
  const btn = (label, onClick, bg, color, extra) => h("button", { onClick, style: { border: "none", borderRadius: 10, padding: "6px 10px", background: bg || "#F3F5F9", color: color || "#1F2233", fontFamily: "inherit", fontWeight: 800, fontSize: 12, cursor: "pointer", ...extra } }, label);
  const dark = (label, value, sub) => h("div", { style: { flex: 1, minWidth: 0, background: `linear-gradient(135deg, ${p.theme.from}, ${p.theme.to})`, color: "#fff", borderRadius: 16, padding: 12, textAlign: "center" } }, h("div", { style: { fontSize: 12 } }, label), h("div", { style: { fontSize: 26, fontWeight: 800, color: p.theme.gaugeDark } }, value), sub && h("div", { style: { fontSize: 11, opacity: 0.85 } }, sub));
  const row = (id, icon, name, sub, value, actions, alert, tap) => h("div", { key: id, style: { display: "flex", gap: 10, alignItems: "center", padding: "10px 0", borderBottom: "1px solid #F0F1F5" } },
    h("span", { onClick: tap, style: { fontSize: 22, cursor: tap ? "pointer" : undefined } }, icon),
    h("div", { onClick: tap, role: tap ? "button" : undefined, tabIndex: tap ? 0 : undefined, style: { flex: 1, minWidth: 0, cursor: tap ? "pointer" : undefined } }, h("div", { style: { fontSize: 13, fontWeight: 800 } }, name), h("div", { style: { fontSize: 11, color: alert ? "#C9372C" : "#8A90A0" } }, sub)),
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
        n(c.amount), [c.finished ? null : btn(c.isPaid ? T("✓ مدفوع", "✓ Paid") : T("ادفع", "Pay"), () => p.togglePay(c), c.isPaid ? "#E4F5EC" : "#1E8E5A", c.isPaid ? "#1E8E5A" : "#fff"), remove("commits", c.id)], !c.isPaid && !c.finished && c.left <= 3, () => setHist(c.id))) : empty(T("ضيف الإيجار أو قسط أو جمعية", "Add rent, an instalment or a savings circle")),
      h("div", { style: { marginTop: 12 } }, input("name", T("الاسم (إيجار، قسط، جمعية)", "Name")), h("div", { style: { display: "flex", gap: 6, marginTop: 6 } }, input("amount", T("المبلغ", "Amount"), "number"), input("day", T("يوم الدفع", "Due day"), "number"), input("total", T("الأقساط", "Count"), "number")), submit(T("+ إضافة التزام", "+ Add"), add))
    ];
  }
  // Floating page: every payment of one commitment, newest month first.
  function history() {
    const c = data.commits.find((x) => x.id === hist);
    if (!c) return null;
    const locale = ar ? "ar-EG-u-nu-latn" : "en-GB";
    const fmt = (d, o) => new Date(d + "T12:00:00Z").toLocaleDateString(locale, { timeZone: "UTC", ...o });
    // A period is named after its middle, so a payday late in the month counts as the next month.
    const month = (start) => fmt(new Date(Date.parse(start + "T12:00:00Z") + 15 * 864e5).toISOString().slice(0, 10), { month: "long" });
    const list = [...c.paid].sort().reverse().map((start) => {
      const x = p.payments.find((r) => r.id === c.id + "-" + start);
      return { start, date: x && x.date, amount: x ? x.amount : c.amount };
    });
    const orange = "#E86F1C";
    return h("div", { onClick: (e) => { e.stopPropagation(); setHist(null); }, style: { position: "fixed", inset: 0, zIndex: 3, background: "rgba(20,26,38,0.55)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 } },
      h("div", { role: "dialog", "aria-label": c.name, onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 340, maxHeight: "82vh", overflowY: "auto", overscrollBehavior: "contain", background: "#fff", borderRadius: 22, padding: "0 16px 16px" } },
        h("div", { style: { position: "sticky", top: 0, background: "#fff", display: "flex", direction: "ltr", flexDirection: ar ? "row-reverse" : "row", alignItems: "center", padding: "14px 0 10px" } },
          h("button", { className: "x-btn", onClick: () => setHist(null), "aria-label": T("إغلاق", "Close") }, "✕"),
          h("div", { dir: ar ? "rtl" : "ltr", style: { flex: 1, minWidth: 0, textAlign: "center", fontSize: 17, fontWeight: 800 } }, (c.total ? "📱 " : "🏠 ") + c.name),
          h("div", { style: { width: 34 } })),
        dark(T("إجمالي المدفوع · عدد الدفعات: ", "Total paid · payments: ") + list.length, h("span", { style: { color: "#FF8A2A" } }, n(list.reduce((s, x) => s + x.amount, 0)))),
        list.length ? list.map((x) => h("div", { key: x.start, style: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, padding: "13px 2px", borderBottom: "1px solid #F0F1F5" } },
          h("div", null,
            h("div", { style: { fontSize: 14, fontWeight: 800 } }, x.date ? fmt(x.date, { weekday: "long" }) + " " + fmt(x.date, { day: "numeric", month: "long", year: "numeric" }) : T("التاريخ مش متسجل", "Date not recorded")),
            h("div", { style: { fontSize: 11, color: "#8A90A0" } }, T("دفعة شهر " + month(x.start), month(x.start) + " payment"))),
          h("b", { style: { color: orange } }, n(x.amount)))) : empty(T("لسه ما دفعتش الالتزام ده", "No payments yet"))));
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
    const day = 864e5, elapsed = Math.max(1, Math.round((new Date(p.today) - new Date(key)) / day) + 1);
    const days = Math.max(1, p.days || 1), money = (v) => n(v) + " " + p.currency;
    const exp = p.now.rows.filter((r) => !r.inc), spent = p.now.expense, income = p.now.income;
    if (!exp.length && !income) return [empty(T("لسه ما سجلتش حاجة الشهر ده. سجّل دخلك وأول مصروف وأنا أقولك رأيي.", "Nothing recorded yet. Add your income and a first expense and I will tell you what I think."))];
    const fixedRe = /^c\d+-/;
    const fixed = exp.filter((r) => fixedRe.test(r.id)).reduce((t, r) => t + r.amount, 0);
    const reserved = data.commits.filter((c) => !c.paid.includes(key) && !(c.total && c.paid.length >= c.total)).reduce((t, c) => t + c.amount, 0);
    const free = p.balance - reserved, safe = Math.max(0, free / days), rate = (spent - fixed) / elapsed;
    // The wording changes with the data, so it does not sound the same after every entry.
    const seed = p.count + Math.round(spent);
    const pick = (list) => list[seed % list.length];
    const talk = [];
    const say = (text, tone) => talk.push({ text, tone });

    const last = p.last;
    if (last) {
      const share = income ? last.amount / income : 0, times = exp.filter((r) => r.name === last.name).length;
      const head = T(`آخر حاجة سجلتها ${money(last.amount)} في «${last.name}». `, `Your latest entry is ${money(last.amount)} on ${last.name}. `);
      if (share >= 0.15) say(head + T(`دي لوحدها ${Math.round(share * 100)}% من دخلك، مبلغ تقيل. لو كانت مش متخططة، هدّي الصرف كام يوم.`, `That alone is ${Math.round(share * 100)}% of your income. If it was unplanned, slow down for a few days.`), "bad");
      else if (last.amount > safe && safe > 0) say(head + pick([T("دي أكبر من حد يومك، فحاول تعوّضها بكرة.", "That is above your daily limit, so make it up tomorrow."), T("عدّت حد اليوم، ولا يهمك بس خد بالك من اللي بعدها.", "Over today's limit. Watch the next one.")]), "warn");
      else if (times >= 4) say(head + T(`ودي المرة رقم ${times} في نفس البند الشهر ده. المبالغ الصغيرة المتكررة بتتجمع.`, `That is ${times} times on this category this month. Small ones add up.`), "warn");
      else say(head + pick([T("مبلغ معقول ومش مقلقني.", "A reasonable amount."), T("كده تمام، في الحدود.", "That is within limits."), T("مصروف عادي، كمّل.", "Normal spending, carry on.")]), "good");
    }

    if (free <= 0) say(T(`بصراحة الوضع صعب: المتاح بعد الالتزامات ${money(free)}. وقّف أي صرف مش ضروري لحد الراتب.`, `Honestly this is tight: ${money(free)} left after commitments. Stop anything non-essential until payday.`), "bad");
    else if (rate > safe * 1.15) say(T(`بتصرف حوالي ${money(rate)} في اليوم، واللي يكفيك للراتب ${money(safe)} بس. بالمعدل ده الفلوس تخلص قبل الراتب بحوالي ${Math.max(1, Math.round(days - free / rate))} يوم.`, `You spend about ${money(rate)} a day but only ${money(safe)} lasts until payday.`), "bad");
    else if (rate > safe * 0.85) say(T(`ماشي على الحافة: تقدر توصل للراتب لو صرفك ما عداش ${money(safe)} في اليوم.`, `You are close to the edge: keep under ${money(safe)} a day.`), "warn");
    else say(T(`وضعك كويس. فاضل ${days} يوم ومعاك ${money(free)}، يعني حوالي ${money(safe)} في اليوم.`, `You are doing well: ${days} days left with ${money(free)}, about ${money(safe)} a day.`), "good");
    if (elapsed < 5) say(T("إحنا لسه في أول الشهر، فخد كلامي عن المعدل على إنه تقدير مبدئي.", "It is early in the month, so treat the pace as a first estimate."));

    const top = p.now.categories[0];
    if (top && spent) say(T(`أكتر حاجة واكلة فلوسك «${top.name}»: ${money(top.total)}، يعني ${Math.round((top.total / spent) * 100)}% من صرفك.`, `Most of your money goes to ${top.name}: ${money(top.total)} (${Math.round((top.total / spent) * 100)}%).`));

    const past = p.history.filter((h2) => h2.expense > 0);
    if (past.length) {
      const avg = past.reduce((t, h2) => t + h2.expense, 0) / past.length;
      say(T(`بصيت على ${past.length} ${past.length > 2 && past.length < 11 ? "شهور" : "شهر"} فاتوا: متوسط صرفك ${money(avg)} في الشهر، وانت دلوقتي عند ${money(spent)}.`, `Over ${past.length} past month(s) you averaged ${money(avg)}; so far this month ${money(spent)}.`), spent > avg ? "warn" : "good");
      const prevEnd = new Date(new Date(p.prevStart).getTime() + elapsed * day).toISOString().slice(0, 10), before = {};
      p.prev.rows.filter((r) => !r.inc && r.date < prevEnd).forEach((r) => { before[r.name] = (before[r.name] || 0) + r.amount; });
      const up = p.now.categories.find((c) => before[c.name] && c.total > before[c.name] * 1.2);
      if (up) say(T(`ولاحظت إن «${up.name}» زاد عن نفس المدة من الشهر اللي فات، من ${money(before[up.name])} لـ ${money(up.total)}.`, `${up.name} is up from ${money(before[up.name])} to ${money(up.total)} versus the same days last month.`), "warn");
    }
    if (!income) say(T("ما سجلتش دخل الشهر ده، سجّله علشان رأيي يبقى أدق.", "No income recorded this month; add it for a better opinion."), "warn");
    if (reserved) say(T(`ماتنساش عندك التزامات لسه ${money(reserved)}، وأنا شايلها من حسابي.`, `You still owe ${money(reserved)} in commitments; I have set it aside.`), "warn");
    const owed = data.debts.filter((d) => d.mine).reduce((t, d) => t + d.amount, 0), owe = data.debts.filter((d) => !d.mine).reduce((t, d) => t + d.amount, 0);
    if (owed) say(T(`ليك عند الناس ${money(owed)}، لو حصّلتها هتفرق معاك.`, `People owe you ${money(owed)}.`));
    if (owe) say(T(`وعليك ${money(owe)}، اعمل حسابها.`, `You owe ${money(owe)}; plan for it.`), "warn");

    const bad = talk.some((m) => m.tone === "bad");
    say(bad ? T("نصيحتي: أجّل أي شرا كبير، واكتب كل مصروف أول بأول.", "My advice: postpone big purchases and log every expense.")
      : free > safe * 7 && income ? T(`لو ينفع، شيل ${money(free * 0.1)} على جنب دلوقتي كادخار قبل ما تتصرف.`, `If you can, set aside ${money(free * 0.1)} now as savings.`)
      : T("نصيحتي: خليك على نفس الهدوء وراجعني بعد كل مصروف.", "Keep it steady and check back after each expense."), bad ? "bad" : "good");

    const color = { good: "#E9F7EF", warn: "#FFF4E3", bad: "#FDEAEA" };
    return [h("div", { style: { display: "flex", gap: 8, alignItems: "center", margin: "4px 0 8px", fontSize: 13, fontWeight: 800 } }, h("span", { style: { fontSize: 28 } }, "🧑‍💼"), T("مستشارك بيقولك:", "Your advisor says:")),
      harvest(),
      ...talk.map((m, i) => h("div", { key: i, style: { background: color[m.tone] || "#F3F5F9", borderRadius: 16, borderStartStartRadius: 4, padding: "10px 12px", marginTop: 8, fontSize: 13, lineHeight: 1.8, fontWeight: 600 } }, m.text))];
  }
  function harvest() {
    const w = p.week, money = (v) => n(v) + " " + p.currency;
    if (!w.rows.length) return null;
    const by = {}, perDay = {};
    w.rows.forEach((r) => { by[r.name] = (by[r.name] || 0) + r.amount; perDay[r.date] = (perDay[r.date] || 0) + r.amount; });
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])[0];
    const worst = Object.entries(perDay).sort((a, b) => b[1] - a[1])[0];
    const dayName = (d) => new Date(d + "T12:00:00Z").toLocaleDateString(ar ? "ar-EG" : "en-GB", { weekday: "long" });
    const diff = w.prevTotal ? Math.round((w.total / w.prevTotal - 1) * 100) : null;
    const verdict = diff === null ? T("ده أول أسبوع أقارن بيه، نشوف اللي جاي.", "First week to compare; let us see the next one.")
      : diff <= -10 ? T(`برافو! صرفت أقل من الأسبوع اللي قبله بـ ${-diff}%.`, `Well done: ${-diff}% less than the week before.`)
      : diff >= 10 ? T(`خد بالك، صرفت أكتر من الأسبوع اللي قبله بـ ${diff}%.`, `Careful: ${diff}% more than the week before.`)
      : T("صرفك قريب من الأسبوع اللي قبله.", "About the same as the week before.");
    return h("div", { key: "week", style: { marginTop: 8, borderRadius: 16, padding: 12, color: "#fff", background: `linear-gradient(135deg, ${p.theme.from}, ${p.theme.to})`, fontSize: 13, lineHeight: 1.8 } },
      h("div", { style: { fontWeight: 800, color: p.theme.gaugeDark } }, "🌾 " + T("حصاد الأسبوع", "Your week")),
      h("div", { style: { fontSize: 11, opacity: 0.75 } }, w.start + " → " + w.end),
      h("div", null, T(`صرفت ${money(w.total)} على ${w.rows.length} عملية. أكتر بند «${top[0]}» بـ ${money(top[1])}، وأتقل يوم كان ${dayName(worst[0])} (${money(worst[1])}).`, `You spent ${money(w.total)} in ${w.rows.length} entries. Top: ${top[0]} (${money(top[1])}). Heaviest day: ${dayName(worst[0])} (${money(worst[1])}).`)),
      h("div", { style: { fontWeight: 800 } }, verdict));
  }
  const items = [["commits", "🧾", T("التزاماتي", "Commitments"), T("إيجار وأقساط وجمعيات", "Rent and instalments")], ["debts", "🤝", T("السلف والديون", "Debts"), T("ليك وعليك", "Owed and owing")], ["advisor", "💡", T("مستشار المصاريف", "Advisor"), T("توقع آخر الشهر", "Month-end forecast")]];
  const close = () => (page ? open(null) : p.onClose());
  const title = page ? items.find((i) => i[0] === page)[2] : T("المزيد", "More");
  return h("div", { onClick: p.onClose, style: { position: "fixed", inset: 0, zIndex: 40, background: "rgba(20,26,38,0.5)", display: "flex", alignItems: "center", justifyContent: "center", padding: 18 } },
    h("div", { onClick: (e) => e.stopPropagation(), style: { width: "100%", maxWidth: 340, maxHeight: "82vh", overflowY: "auto", overscrollBehavior: "contain", background: "#fff", borderRadius: 22, padding: "0 16px 16px", color: "#1F2233", textAlign: "start" } },
      h("div", { style: { position: "sticky", top: 0, zIndex: 2, background: "#fff", display: "flex", direction: "ltr", flexDirection: ar ? "row-reverse" : "row", alignItems: "center", padding: "14px 0 10px" } },
        h("button", { className: "x-btn", onClick: close, "aria-label": T("إغلاق", "Close"), style: { width: 34, height: 34, borderRadius: 12, border: "none", background: "#F3F5F9", fontSize: 16, fontWeight: 700, padding: 0 } }, "✕"),
        h("div", { style: { flex: 1, textAlign: "center", fontSize: 17, fontWeight: 800 } }, title),
        h("div", { style: { width: 34 } })),
      page === null ? items.map(([k, icon, name, sub]) => h("button", { key: k, onClick: () => open(k), style: { display: "flex", gap: 12, alignItems: "center", width: "100%", marginTop: 8, padding: 14, borderRadius: 16, border: "none", background: "#F3F5F9", fontFamily: "inherit", color: "#1F2233", textAlign: "start" } }, h("span", { style: { fontSize: 28, position: "relative" } }, icon, k === "commits" && p.alerts.length > 0 && p.dot, k === "advisor" && p.news.length > 0 && p.dot), h("span", { style: { flex: 1 } }, h("span", { style: { display: "block", fontWeight: 800, fontSize: 14 } }, name), h("span", { style: { display: "block", fontSize: 11, color: "#8A90A0" } }, sub))))
        : h(React.Fragment, null, ...(page === "commits" ? commits() : page === "debts" ? debts() : advisor()))),
    page === "commits" && hist && history());
};
