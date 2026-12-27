const KEY = "penwing-cycle";
const NAMES = { period: "Period", follicular: "Follicular", luteal: "Luteal", off: "Off period" };
const WHERE = { period: "on your period", follicular: "in your follicular phase", luteal: "in your luteal phase", off: "off your period" };
const MESSAGES = {
  setup: "The Hevy keys are missing. Add them in Vercel and redeploy.",
  expired: "That login took too long or was opened in another browser. Try again.",
  declined: "You declined access, so nothing was connected.",
  login: "Hevy did not complete the login. Try again.",
  permission: "This app does not have permission to read workouts. Connect again and allow it.",
  busy: "Hevy is receiving too many requests. Wait five minutes and refresh.",
  hevy: "Hevy did not respond properly. Refresh to try again.",
  offline: "Your workouts could not be loaded. Check your connection and refresh.",
  storage: "This browser would not save your dates. Turn off private browsing and try again.",
};

const view = document.getElementById("view");
const noticeBox = document.getElementById("notice");
const state = { demo: false, signedIn: false, username: "", workouts: [], settings: null, liftId: null, partial: false };

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
function s(tag, props = {}, ...kids) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(props)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}
function show(...nodes) {
  view.replaceChildren(...nodes.filter(Boolean));
  window.scrollTo(0, 0);
}
function notice(code) {
  noticeBox.textContent = code ? MESSAGES[code] || code : "";
  noticeBox.hidden = !code;
  if (code) noticeBox.scrollIntoView({ block: "center" });
}

const todayIso = () => Cycle.localDate(new Date());
const date = (n, year) => new Date(n * 86400000).toLocaleDateString(undefined, { day: "numeric", month: "short", year: year ? "numeric" : undefined, timeZone: "UTC" });
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const lb = () => state.settings.unit === "lb";
const weight = (kg) => (lb() ? `${Math.round(kg * 2.20462 * 2) / 2} lb` : `${Math.round(kg * 100) / 100} kg`);
const setText = (p) => (p.weighted ? `${weight(p.weight)} × ${p.reps}` : plural(p.reps, "rep"));
const tag = (phase) => h("span", { class: "tag " + (phase || "none") }, phase ? NAMES[phase] : "Not placed yet");

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    return d && Array.isArray(d.starts) && d.starts.length && d.consent ? d : null;
  } catch { return null; }
}
function save(settings) {
  if (state.demo) return true;
  try { localStorage.setItem(KEY, JSON.stringify(settings)); return true; } catch { notice("storage"); return false; }
}

/* Loading */

async function fetchPage(page) {
  const r = await fetch("/api/workouts?page=" + page, { cache: "no-store" });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || "hevy");
  return data;
}
// Reads back only as far as the first period date.
async function loadHistory() {
  const first = await fetchPage(1);
  state.username = first.username;
  state.workouts = first.workouts;
  state.signedIn = true;
  state.pages = first.pages;
  state.loaded = 1;
}
async function loadBack() {
  const from = Math.min(...state.settings.starts.map(Cycle.num));
  const last = Math.min(state.pages, 60);
  const reached = () => state.workouts.some((w) => Cycle.num(Cycle.localDate(new Date(w.start))) < from);
  while (state.loaded < last && !reached()) {
    const pages = [1, 2, 3, 4].map((i) => state.loaded + i).filter((p) => p <= last);
    const got = await Promise.all(pages.map(fetchPage));
    state.workouts.push(...got.flatMap((g) => g.workouts));
    state.loaded += pages.length;
  }
  state.partial = state.loaded < state.pages && !reached();
}

/* Screens */

function header() {
  return h("div", { class: "top" }, h("span", { class: "brand" }, "Penwing"),
    !state.demo && h("button", { class: "link", type: "button", onclick: settingsScreen }, "Settings"));
}
function footer() {
  return h("footer", {}, "Penwing shows patterns in your own log. It is not medical advice, contraception or a fertility tool, and it is not run or endorsed by Hevy. ", h("a", { href: "/privacy" }, "Privacy"));
}

function landing() {
  const saved = load();
  show(
    h("div", { class: "top" }, h("span", { class: "brand" }, "Penwing")),
    h("h1", {}, "See your lifts in the context of your cycle"),
    h("p", { class: "lead" }, "Your period app tracks your cycle. Hevy tracks your lifts. Penwing puts them side by side, using the workouts you have already logged."),
    h("a", { class: "button", href: "/api/login" }, "Connect Hevy"),
    h("button", { class: "button quiet", type: "button", onclick: startDemo }, "Look around with sample data"),
    h("section", { class: "card" },
      h("h2", {}, "What you will see"),
      h("p", { class: "muted" }, "Whether your strength really shifts between phases, or not."),
      h("p", { class: "muted" }, "Your best lift in each phase, so a hard week is compared with other hard weeks."),
      h("p", { class: "muted", style: "margin:0" }, "Only what your own log supports. When there is not enough data, it says so.")),
    h("p", { class: "small muted" }, "Penwing only reads your workouts and never changes them. Your period dates stay on this device."),
    saved && h("button", { class: "link small", type: "button", onclick: () => { localStorage.removeItem(KEY); landing(); } }, "Delete the period dates saved on this device"),
    footer());
}

function startDemo() {
  const d = sampleData(todayIso(), Cycle);
  Object.assign(state, { demo: true, workouts: d.workouts, settings: d.settings, liftId: null, partial: false });
  notice();
  history.replaceState(null, "", "/?demo");
  dashboard();
}
function leaveDemo() {
  Object.assign(state, { demo: false, workouts: [], settings: null, liftId: null });
  history.replaceState(null, "", "/");
  start();
}

function setupScreen(existing) {
  const base = existing || { starts: [], periodDays: 5, simple: false, unit: /^en-US/.test(navigator.language) ? "lb" : "kg" };
  const list = h("ul", { class: "dates" });
  const addDate = (value = "") => {
    const input = h("input", { type: "date", max: todayIso(), value, "aria-label": "Period start date" });
    const li = h("li", {}, input, h("button", { class: "link", type: "button", onclick: () => li.remove() }, "Remove"));
    list.append(li);
    return input;
  };
  const known = [...base.starts].sort().reverse();
  known.forEach((d) => addDate(d));
  for (let i = known.length; i < 3; i++) addDate();

  const days = h("input", { type: "number", id: "days", min: 1, max: 10, value: base.periodDays, inputmode: "numeric" });
  const simple = h("input", { type: "checkbox", checked: base.simple });
  const consent = h("input", { type: "checkbox", checked: Boolean(existing) });
  const unit = h("select", { id: "unit" }, ["kg", "lb"].map((u) => h("option", { value: u, selected: u === base.unit }, u)));

  const submit = async (e) => {
    e.preventDefault();
    const starts = [...new Set([...list.querySelectorAll("input")].map((i) => i.value).filter(Boolean))].sort();
    const n = Number(days.value);
    if (!starts.length) return notice("Add at least one period start date.");
    if (starts.at(-1) > todayIso()) return notice("Period start dates cannot be in the future.");
    if (starts.some((d, i) => i && Cycle.num(d) - Cycle.num(starts[i - 1]) < 15)) return notice("Two of your dates are less than 15 days apart. Enter only the first day of each period.");
    if (!Number.isInteger(n) || n < 1 || n > 10) return notice("Enter how many days your period usually lasts, from 1 to 10.");
    if (!consent.checked) return notice("Tick the box to agree before continuing.");
    const settings = { starts, periodDays: n, simple: simple.checked, unit: unit.value, consent: base.consent || new Date().toISOString() };
    if (!save(settings)) return;
    state.settings = settings;
    notice();
    await openDashboard();
  };

  show(
    h("div", { class: "top" }, h("span", { class: "brand" }, "Penwing")),
    h("h1", {}, existing ? "Your cycle" : "When did your last few periods start?"),
    h("p", { class: "lead" }, "Enter the first day of each one. Three dates are enough to begin. Older dates from your period app give clearer results."),
    h("form", { onsubmit: submit, novalidate: true },
      h("div", { class: "field" }, list, h("button", { class: "link", type: "button", onclick: () => addDate().focus() }, "Add another date")),
      h("div", { class: "field" }, h("label", { for: "days" }, "How many days does your period usually last?"), days),
      h("div", { class: "field" }, h("label", { for: "unit" }, "Show weights in"), unit),
      h("div", { class: "field" }, h("label", { class: "check" }, simple, h("span", {}, "My cycle is irregular, or I use hormonal contraception. Compare only my period days with other days."))),
      h("div", { class: "field" }, h("label", { class: "check" }, consent, h("span", {}, "I am 16 or over, and I agree to Penwing using my period dates to compare my workouts. The dates stay on this device. ", h("a", { href: "/privacy", target: "_blank" }, "Privacy")))),
      h("button", { class: "button", type: "submit" }, existing ? "Save" : "See my lifts"),
      existing && h("button", { class: "button quiet", type: "button", onclick: () => { notice(); dashboard(); } }, "Cancel")));
}

function settingsScreen() {
  notice();
  show(
    h("div", { class: "top" }, h("span", { class: "brand" }, "Penwing"), h("button", { class: "link", type: "button", onclick: dashboard }, "Back")),
    h("h1", {}, "Settings"),
    h("p", { class: "muted" }, state.username ? "Connected to Hevy as " + state.username : "Connected to Hevy"),
    h("button", { class: "button", type: "button", onclick: () => setupScreen(state.settings) }, "Edit period dates"),
    h("button", { class: "button quiet", type: "button", onclick: () => { localStorage.removeItem(KEY); state.settings = null; setupScreen(); } }, "Delete my dates"),
    h("button", { class: "button quiet", type: "button", onclick: logout }, "Log out"),
    h("p", { class: "small muted" }, "Your dates are saved only in this browser. Add Penwing to your Home Screen so the browser is less likely to clear them."),
    h("p", { class: "small muted" }, "To end access completely, go to your profile settings in Hevy, then Apps and AI plugins."),
    footer());
}
async function logout() {
  try {
    const r = await fetch("/api/logout", { method: "POST" });
    if (!r.ok) throw new Error();
    location.replace("/");
  } catch { notice("offline"); }
}

function periodStarted() {
  const starts = state.settings.starts;
  const today = todayIso();
  if (Cycle.num(today) - Cycle.num([...starts].sort().at(-1)) < 15) return notice("Your last period started less than 15 days ago. If that date is wrong, change it in Settings.");
  const settings = { ...state.settings, starts: [...starts, today] };
  if (!save(settings)) return;
  state.settings = settings;
  dashboard();
}

/* Charts */

function mark(phase, x, y, r = 4.5) {
  const c = `var(--${phase || "none"})`;
  if (phase === "period") return s("circle", { cx: x, cy: y, r, fill: c });
  if (phase === "luteal") return s("path", { d: `M${x} ${y - r - 1}L${x + r + 1} ${y}L${x} ${y + r + 1}L${x - r - 1} ${y}Z`, fill: c });
  if (!phase) return s("circle", { cx: x, cy: y, r: 2, fill: c });
  return s("circle", { cx: x, cy: y, r: r - 1, fill: "var(--card)", stroke: c, "stroke-width": 2 });
}
function legend(phases, unplaced) {
  const item = (p, text) => h("span", {}, s("svg", { viewBox: "0 0 14 14", "aria-hidden": "true" }, mark(p, 7, 7)), text);
  return h("div", { class: "legend" }, phases.map((p) => item(p, NAMES[p])), unplaced && item(null, "Not placed yet"));
}

function cycleChart(a) {
  const rows = a.cycles.slice(-6);
  const left = 48, right = 34, width = 340, row = 24;
  const most = Math.min(60, Math.max(28, ...rows.map((c) => c.length)));
  const step = (width - left - right) / most;
  const svg = s("svg", { viewBox: `0 0 ${width} ${rows.length * row}`, role: "img", "aria-label": `Your last ${plural(rows.length, "cycle")}, with a dot on each day you trained` });
  rows.forEach((c, i) => {
    const y = i * row;
    svg.append(s("text", { x: 0, y: y + 14 }, date(c.start)));
    for (let d = 0; d < Math.min(c.length, 60); d++) {
      const { phase } = Cycle.phaseOf(c.start + d, a.cycles, state.settings);
      svg.append(s("rect", { x: left + d * step, y: y + 2, width: Math.max(step - 0.8, 1), height: 16, fill: `var(--${phase || "none"})`, opacity: phase ? 0.26 : 0.16 }));
    }
    for (const w of a.sessions.filter((w) => w.date >= c.start && w.date <= c.end && w.date - c.start < 60)) {
      svg.append(s("circle", { cx: left + (w.date - c.start + 0.5) * step, cy: y + 10, r: 2.8, fill: "var(--ink)" }));
    }
    svg.append(s("text", { x: width, y: y + 14, "text-anchor": "end" }, c.complete ? c.length + "d" : "now"));
  });
  return svg;
}

function liftChart(lift) {
  const pts = lift.points, W = 340, H = 170, L = 34, B = 22, T = 10, R = 8;
  const scale = lift.weighted && lb() ? 2.20462 : 1;
  const x0 = pts[0].date, x1 = Math.max(pts.at(-1).date, x0 + 1);
  let lo = Math.min(...pts.map((p) => p.value)), hi = Math.max(...pts.map((p) => p.value));
  const room = (hi - lo || hi * 0.1) * 0.12; lo -= room; hi += room;
  const X = (d) => L + ((d - x0) / (x1 - x0)) * (W - L - R), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${lift.title}: ${plural(pts.length, "session")} over time, marked by cycle phase` });
  for (const f of [0.1, 0.5, 0.9]) {
    const v = lo + (hi - lo) * f;
    svg.append(s("line", { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: "var(--line)" }), s("text", { x: L - 6, y: Y(v) + 4, "text-anchor": "end" }, String(Math.round(v * scale))));
  }
  if (lift.trend) svg.append(s("line", { x1: X(x0), y1: Y(lift.trend(x0)), x2: X(x1), y2: Y(lift.trend(x1)), stroke: "var(--muted)", "stroke-width": 1.5, "stroke-dasharray": "4 4" }));
  for (const p of pts) svg.append(mark(p.phase, X(p.date), Y(p.value)));
  svg.append(s("text", { x: L, y: H - 4 }, date(x0)), s("text", { x: W - R, y: H - 4, "text-anchor": "end" }, date(x1)));
  return svg;
}

/* Dashboard */

function sentence(f, subject, verb) {
  if (f.status === "clear") return `${subject} ${verb} about ${Math.round(Math.abs(f.diff))}% ${f.diff < 0 ? "lower" : "higher"} ${WHERE[f.phase]}`;
  if (f.status === "none") return `No clear difference between phases for ${subject.toLowerCase()} so far`;
  return "Not enough data for a pattern yet";
}

function nowCard(a) {
  const n = a.now;
  let text = "Your phase is confirmed once you log your next period.";
  if (n.late) text = "It has been over 60 days since the last date you logged. Add any periods you have missed.";
  else if (n.phase === "period") text = "You are on your period. Today counts towards your period records.";
  else if (state.settings.simple) text = "Today counts as an off-period day.";
  return h("section", { class: "now" }, h("p", { class: "day" }, "Cycle day " + n.day), h("p", { class: "muted" }, text),
    !state.demo && h("button", { class: "button quiet", type: "button", onclick: periodStarted }, "My period started today"));
}

function latestCard(a) {
  const w = a.latest;
  if (!w || !w.lifts.length) return null;
  const items = w.lifts.map((l) => {
    const lift = a.lifts.find((x) => x.id === l.id);
    let text = "First session logged in these cycles";
    if (lift) {
      const event = a.events.find((e) => e.id === l.id && e.session === w);
      if (lift.best.session === w && lift.points.length > 1) text = "Your best ever";
      else if (l.value === lift.best.value) text = "Matches your best ever";
      else if (event) text = `Your best yet ${WHERE[w.phase]}, up from ${setText(event.previous)}`;
      else if (w.phase && lift.records[w.phase].session !== w) text = `Your best ${WHERE[w.phase]} is ${setText(lift.records[w.phase])}`;
      else if (w.phase) text = `Your first ${WHERE[w.phase]}`;
      else text = `Your best ever is ${setText(lift.best)}`;
    }
    return h("li", {}, h("span", {}, l.title), h("b", {}, setText(l)), h("small", {}, text));
  });
  return h("section", {}, h("h2", {}, "Last workout"),
    h("p", { class: "muted" }, `${w.title || "Workout"}, ${date(w.date)}, cycle day ${w.day}. `, tag(w.phase)),
    h("div", { class: "card" }, h("ul", { class: "records" }, items)));
}

function liftSection(a) {
  if (!a.lifts.length) return h("section", {}, h("h2", {}, "Your lifts"), h("p", { class: "muted" }, "Log the same exercise at least twice in Hevy to see it here."));
  const lift = a.lifts.find((l) => l.id === state.liftId) || a.lifts[0];
  const pick = h("select", { id: "lift", onchange: (e) => { state.liftId = e.target.value; box.replaceWith(liftSection(a)); document.getElementById("lift").focus(); } },
    a.lifts.map((l) => h("option", { value: l.id, selected: l === lift }, l.title + (l.weighted ? "" : " (reps)"))));
  const f = lift.finding;
  const box = h("section", {},
    h("h2", {}, "Lift by lift"),
    h("div", { class: "card" },
      h("label", { for: "lift" }, "Exercise"), pick,
      h("p", { class: "finding", style: "margin-top:18px" }, sentence(f, lift.weighted ? "This lift" : "Your reps", lift.weighted ? "runs" : "run")),
      h("p", { class: "small muted" }, f.status === "waiting"
        ? "Each phase needs at least four sessions of this exercise, across two cycles."
        : `Compared with your overall trend, the dashed line. ${plural(f.n, "session")} across ${plural(f.cycles, "cycle")}.`),
      liftChart(lift), legend(a.phases, lift.points.some((p) => !p.phase)),
      h("p", { class: "small muted", style: "margin:14px 0 18px" }, lift.weighted ? `Best set each session, as an estimated one-rep max in ${state.settings.unit}.` : "Most reps in one set, each session."),
      h("h3", {}, "Best by phase"),
      h("ul", { class: "records" },
        a.phases.map((p) => { const r = lift.records[p]; return h("li", {}, tag(p), h("b", {}, r ? setText(r) : "None yet"), r && h("small", {}, date(r.date, true))); }),
        h("li", {}, h("span", {}, "All time"), h("b", {}, setText(lift.best)), h("small", {}, date(lift.best.date, true))))));
  return box;
}

function recapSection(a) {
  if (!a.recap) return null;
  const { cycle, records } = a.recap;
  const top = new Map();
  for (const r of records) top.set(r.id + r.phase, r);
  const list = [...top.values()].slice(-6).reverse();
  return h("section", {}, h("h2", {}, "Last cycle"),
    h("p", { class: "muted" }, `${date(cycle.start)} to ${date(cycle.end)}, ${cycle.length} days. ` + (list.length ? `${plural(top.size, "phase record")}.` : "No new phase records.")),
    list.length > 0 && h("div", { class: "card" }, h("ul", { class: "records" }, list.map((r) =>
      h("li", {}, h("span", {}, r.title), h("b", {}, setText(r)), h("small", {}, tag(r.phase), `, up from ${setText(r.previous)}`))))));
}

function dashboard() {
  notice();
  const a = Cycle.analyse(state.workouts, state.settings, todayIso());
  const o = a.overall;
  show(
    state.demo && h("div", { class: "sample" }, h("span", {}, "Sample data, not a real person"), h("button", { class: "link", type: "button", onclick: leaveDemo }, "Exit")),
    header(), nowCard(a),
    h("section", {},
      h("p", { class: "finding" }, sentence(o, "Your lifts", "run")),
      h("p", { class: "small muted" }, o.status === "waiting"
        ? `You have ${plural(o.n, "workout")} placed in a phase so far. Each phase needs at least four, across two cycles. Adding older period dates is the quickest way to get there.`
        : `Based on ${plural(o.n, "workout")} across ${plural(o.cycles, "cycle")}, allowing for getting stronger over time. This is a pattern in your log and may have other causes.`),
      h("div", { class: "card" }, cycleChart(a),
        h("p", { class: "small muted", style: "margin:14px 0 0" }, "Each row is a cycle and each dot is a workout."), 
        h("div", { class: "legend" }, a.phases.map((p) => h("span", {}, s("svg", { viewBox: "0 0 14 14", "aria-hidden": "true" }, s("rect", { x: 1, y: 1, width: 12, height: 12, fill: `var(--${p})`, opacity: 0.4 })), NAMES[p]))))),
    latestCard(a), liftSection(a), recapSection(a),
    h("section", {}, h("h2", {}, "How phases are estimated"),
      h("p", { class: "small muted" }, state.settings.simple
        ? `The first ${plural(state.settings.periodDays, "day")} of each cycle count as your period. Every other day counts as off period.`
        : `The first ${plural(state.settings.periodDays, "day")} count as your period. The 14 days before your next period count as luteal, and the days between as follicular. Real cycles vary, so treat these as estimates. Cycles shorter than 21 days or longer than 45 are not split.`),
      state.partial && h("p", { class: "small muted" }, "Only your most recent 600 workouts are included.")),
    footer());
}

async function openDashboard() {
  try {
    if (!state.demo) await loadBack();
    dashboard();
  } catch (e) {
    show(header(), h("p", { class: "muted" }, "Your dates are saved. Your workouts did not load."), h("a", { class: "button", href: "/" }, "Try again"));
    notice(MESSAGES[e.message] ? e.message : "offline");
  }
}

async function start() {
  const q = new URLSearchParams(location.search);
  if (q.has("demo")) return startDemo();
  if (q.has("error")) history.replaceState(null, "", "/");
  try {
    await loadHistory();
    state.settings = load();
    if (state.settings) await openDashboard(); else setupScreen();
  } catch (e) {
    landing();
    if (e.message !== "signed_out") notice(MESSAGES[e.message] ? e.message : "offline");
  }
  if (q.has("error")) notice(MESSAGES[q.get("error")] ? q.get("error") : "login");
}

if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
start();
