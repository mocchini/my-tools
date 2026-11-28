"use strict";
// 乗り換え案内ランチャー型PWA
// Google Maps APIは日本の電車ルートが対象外のため、アプリ内では経路計算をしない。
// 入力から各社の検索URLを組み立て、新しいタブで開く。
const FAV_KEY = "transit-favorites-v1";
const HIST_KEY = "transit-history-v1";
const SET_KEY = "transit-settings-v1";

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)); }
  catch { return fallback; }
}
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

const $ = id => document.getElementById(id);
const modes = { now: "今すぐ", depart: "出発", arrive: "到着", first: "始発", last: "終電" };
const savedProvider = load(SET_KEY, {})?.provider;
let provider = ["yahoo", "google", "navitime"].includes(savedProvider) ? savedProvider : "yahoo";
const pad = n => String(n).padStart(2, "0");
const dateKey = d => [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
let selected = new Date();
let mode = "now";
function loadRoutes(key) {
  const items = load(key, []);
  return Array.isArray(items) ? items.filter(item => item && typeof item.from === "string" && typeof item.to === "string") : [];
}
let favorites = loadRoutes(FAV_KEY);
let recent = loadRoutes(HIST_KEY).filter((item, i, all) =>
  all.findIndex(other => item.from === other.from && item.to === other.to) === i).slice(0, 10);

function button(parent, label, handler, description) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  if (description) b.setAttribute("aria-label", description);
  b.onclick = handler;
  parent.append(b);
  return b;
}

function shift(minutes) {
  selected.setMinutes(selected.getMinutes() + minutes);
  renderTime();
}
for (const [key, label] of Object.entries(modes)) {
  const b = button($("mode"), label, () => {
    if (mode === "now") selected = new Date();
    mode = key;
    renderTime();
  });
  b.dataset.mode = key;
}
function stepper(id, steps, unit) {
  const container = $(id);
  for (const n of steps) {
    if (!n) {
      const value = document.createElement("strong");
      value.id = id + "Value";
      container.append(value);
      continue;
    }
    const magnitude = unit === "時間" ? "" : Math.abs(n);
    button(container, (n < 0 ? "−" : "+") + magnitude, () => shift(n),
      Math.abs(unit === "時間" ? n / 60 : n) + unit + (n < 0 ? "戻す" : "進める"));
  }
}
stepper("hours", [-60, 0, 60], "時間");
stepper("minutes", [-5, -1, 0, 1, 5], "分");
for (const b of $("relative").children) {
  b.onclick = () => {
    selected = new Date();
    shift(Number(b.dataset.offset));
  };
}
function changeDate(d) {
  selected.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
  renderTime();
}
for (const b of document.querySelectorAll("[data-day]")) {
  b.onclick = () => {
    const d = new Date();
    d.setDate(d.getDate() + Number(b.dataset.day));
    changeDate(d);
  };
}
$("when").onchange = e => {
  if (e.target.value) changeDate(new Date(e.target.value + "T12:00"));
  else renderTime();
};
function renderTime() {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const dt = mode === "now" ? now : selected;
  const day = dateKey(dt);
  const days = [dateKey(now), dateKey(tomorrow)];
  const label = ["今日", "明日"][days.indexOf(day)] || day;
  const timed = mode === "depart" || mode === "arrive";
  $("dateControls").hidden = mode === "now";
  $("timeControls").hidden = !timed;
  $("when").value = day;
  for (const b of $("mode").children) b.setAttribute("aria-pressed", b.dataset.mode === mode);
  for (const b of document.querySelectorAll("[data-day]")) b.setAttribute("aria-pressed", day === days[b.dataset.day]);
  const h = pad(dt.getHours()), m = pad(dt.getMinutes());
  $("hoursValue").textContent = h;
  $("minutesValue").textContent = m;
  let summary = label + " " + modes[mode];
  if (mode === "now") summary = "今すぐ出発 · " + h + ":" + m;
  if (timed) {
    const delta = Math.floor(dt.getTime() / 60000) - Math.floor(now.getTime() / 60000);
    const mins = Math.abs(delta);
    const duration = (mins >= 60 ? Math.floor(mins / 60) + "時間" : "") + (mins % 60 || !mins ? mins % 60 + "分" : "");
    summary = label + " " + h + ":" + m + " " + modes[mode] + "指定 · " +
      (delta === 0 ? "現在時刻" : delta > 0 ? "あと" + duration : duration + "前");
  }
  if ($("summary").textContent !== summary) $("summary").textContent = summary;
}

function stationName(value) {
  const name = value.trim();
  return stationValues.has(name) ? name : name.replace(/駅$/, "").trim();
}
function providerStation(value, provider) {
  if (!value) return "";
  const station = stationValues.get(value);
  if (provider === "google") {
    if (station && value !== station.name) return station.prefecture + " " + station.name + "駅";
    return value.endsWith("駅") ? value : value + "駅";
  }
  if (station && value !== station.name && provider === "yahoo") {
    return station.name + "(" + station.prefecture + ")";
  }
  return value;
}
function route() {
  const item = { from: stationName($("from").value), to: stationName($("to").value), via: stationName($("via").value) };
  if (item.from && item.to) return item;
  alert("出発駅と到着駅を入力してください");
  $(item.from ? "to" : "from").focus();
  return null;
}
function buildUrl(provider, { from, to, via }, dt, mode) {
  const y = dt.getFullYear(), m = dt.getMonth() + 1, d = dt.getDate(),
        hh = dt.getHours(), mm = dt.getMinutes();
  from = providerStation(from, provider);
  to = providerStation(to, provider);
  via = providerStation(via, provider);
  const enc = encodeURIComponent;
  if (provider === "google") {
    // Maps URLs（キー不要・無料）。travelmode=transit。日時指定はできないので現在時刻で開く。
    let url = `https://www.google.com/maps/dir/?api=1&origin=${enc(from)}&destination=${enc(to)}&travelmode=transit`;
    if (via) url += `&waypoints=${enc(via)}`;
    return url;
  }
  if (provider === "navitime") {
    // 駅名だけでも検索できることを 2026-11-28 に川口→東京で確認済み。
    // defaultCondition: 0=出発 1=到着 4=始発 5=終電（NAVITIMEの検索結果URLより）
    const cond = { depart: 0, arrive: 1, first: 4, last: 5 }[mode] ?? 0;
    return `https://www.navitime.co.jp/transfer/searchlist?orvStationName=${enc(from)}&dnvStationName=${enc(to)}&defaultCondition=${cond}`;
  }
  // Yahoo!（既定）。type: 1=出発 2=到着 3=始発 4=終電。type=1とtype=3は2026-11-28に川口→東京で動作確認済み。
  const type = { depart: 1, arrive: 2, first: 3, last: 4 }[mode] ?? 1;
  let url = `https://transit.yahoo.co.jp/search/result?from=${enc(from)}&to=${enc(to)}&type=${type}&ticket=ic&y=${y}&m=${m}&d=${d}&hh=${hh}&m1=${Math.floor(mm / 10)}&m2=${mm % 10}`;
  if (via) url += `&via=${enc(via)}`;
  return url;
}


function openProvider(provider, overrideMode) {
  const item = route();
  if (!item) return;
  const condition = overrideMode || mode;
  const dt = mode === "now" ? new Date() : selected;
  const url = buildUrl(provider, item, dt, condition === "now" ? "depart" : condition);
  window.open(url, "_blank", "noopener");
  recent = [{ ...item, at: Date.now() }, ...recent.filter(h => h.from !== item.from || h.to !== item.to)].slice(0, 10);
  save(HIST_KEY, recent);
  renderHistory();
}
function applyRoute(item, reverse = false) {
  $("from").value = reverse ? item.to : item.from;
  $("to").value = reverse ? item.from : item.to;
  $("via").value = item.via || "";
  $("viaDetails").open = Boolean(item.via);
  updateViaLabel();
}
function updateViaLabel() {
  const via = stationName($("via").value);
  $("viaDetails").querySelector("summary").textContent = via ? via + " 経由" : "経由駅を指定";
}
$("via").addEventListener("input", updateViaLabel);
function description(item) {
  return item.from + " → " + item.to + (item.via ? "（" + item.via + "経由）" : "");
}
function renderFavorites() {
  const list = $("favList");
  list.replaceChildren();
  $("favEmpty").hidden = favorites.length > 0;
  favorites.forEach((item, i) => {
    const row = document.createElement("article");
    const title = document.createElement("strong");
    title.textContent = item.name;
    const detail = document.createElement("p");
    detail.textContent = description(item);
    const actions = document.createElement("div");
    actions.className = "buttons";
    button(actions, "検索", () => { applyRoute(item); openProvider(provider); });
    button(actions, "帰り", () => { applyRoute(item, true); openProvider(provider); });
    button(actions, "終電", () => {
      applyRoute(item);
      openProvider(provider === "google" ? "yahoo" : provider, "last");
    });
    button(actions, "削除", () => {
      favorites.splice(i, 1);
      save(FAV_KEY, favorites);
      renderFavorites();
    });
    row.append(title, detail, actions);
    list.append(row);
  });
}
function renderHistory() {
  const list = $("histList");
  list.replaceChildren();
  $("histEmpty").hidden = recent.length > 0;
  for (const item of recent) {
    const b = button(list, description(item), () => { applyRoute(item); openProvider(provider); });
    const at = document.createElement("small");
    at.textContent = new Date(item.at).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
    b.append(at);
  }
}
$("form").onsubmit = e => { e.preventDefault(); openProvider(provider); };
$("swapBtn").onclick = () => {
  const from = $("from").value;
  $("from").value = $("to").value;
  $("to").value = from;
};
$("favBtn").onclick = () => {
  const item = route();
  if (!item) return;
  const name = prompt("お気に入りの名前", item.from + "→" + item.to)?.trim();
  if (!name) return;
  favorites.unshift({ name, ...item });
  save(FAV_KEY, favorites);
  renderFavorites();
};
function renderProvider() {
  for (const b of $("provider").children) b.setAttribute("aria-pressed", b.dataset.provider === provider);
}
for (const b of $("provider").children) {
  b.onclick = () => {
    provider = b.dataset.provider;
    renderProvider();
    save(SET_KEY, { provider });
  };
}

const themeKey = "transit-theme-v1";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let preferredTheme = load(themeKey, null);
function renderTheme() {
  const theme = preferredTheme || (systemTheme.matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#171724" : "#f7f6fc";
  $("themeSwitch").setAttribute("aria-pressed", String(theme === "dark"));
}
$("themeSwitch").onclick = () => {
  preferredTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  renderTheme();
  save(themeKey, preferredTheme);
};
systemTheme.addEventListener("change", renderTheme);
renderTheme();
renderTime();
renderProvider();
renderHistory();
renderFavorites();
setInterval(renderTime, 15000);
window.addEventListener("pageshow", renderTime);
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(console.error);
