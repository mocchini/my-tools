"use strict";
const KEY = "meishi-cards-v1";
const fields = ["name", "company", "dept", "title", "tel", "email", "address", "memo", "raw"];
const $ = id => document.getElementById(id);
const form = $("cardForm");
const themeKey = "meishi-theme-v1";
const systemTheme = matchMedia("(prefers-color-scheme: dark)");
let preferredTheme;
try { preferredTheme = localStorage.getItem(themeKey); } catch { /* 端末設定を使う。 */ }
function applyTheme() {
  const dark = preferredTheme === "dark" || (preferredTheme !== "light" && systemTheme.matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("themeSwitch").setAttribute("aria-pressed", String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#171724" : "#f7f6fc";
}
applyTheme();
systemTheme.addEventListener("change", applyTheme);
$("themeSwitch").onclick = () => {
  preferredTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme();
  try { localStorage.setItem(themeKey, preferredTheme); } catch { /* 現在の画面に反映する。 */ }
};
let editingId = null;
let photo = null;
let sourceFile = null;
let firstCorner = null;
let region = null;
let photoBusy = false;
const picker = $("picker");
const fieldButtons = form.querySelectorAll("[data-field]");
let activeField = "";
let pickerURL = null;
let zoom = 1;
const view = $("viewport");
const pointers = new Map();
let drag = null;
let pinch = null;
let draft = null;
function updateRegionUI() {
  for (const button of fieldButtons) button.disabled = photoBusy || !photo;
  $("regionHint").textContent = firstCorner ? "反対側の角を選んでください。" :
    "1本指で文字を囲みます。2本指で画像を移動・拡大・縮小できます。";
  const box = $("regionBox");
  const bounds = draft || region || firstCorner;
  box.hidden = !bounds;
  if (bounds) Object.assign(box.style, {
    left: bounds.x * 100 + "%", top: bounds.y * 100 + "%",
    width: (bounds.width || 0) * 100 + "%", height: (bounds.height || 0) * 100 + "%"
  });
  $("ocrBtn").disabled = photoBusy || !photo;
  $("readRegion").disabled = photoBusy || !region;
}
function clearRegion() {
  resetGesture();
  firstCorner = null;
  region = null;
  updateRegionUI();
}
function setZoom(value, anchor, focus) {
  const rect = view.getBoundingClientRect();
  focus ??= {x:rect.left + view.clientWidth / 2, y:rect.top + view.clientHeight / 2};
  anchor ??= imagePoint(focus);
  zoom = Math.min(4, Math.max(1, value));
  $("photoStage").style.width = zoom * 100 + "%";
  const image = $("pickerImage").getBoundingClientRect();
  view.scrollLeft += image.left + anchor.x * image.width - focus.x;
  view.scrollTop += image.top + anchor.y * image.height - focus.y;
  $("zoomLevel").value = Math.round(zoom * 100) + "%";
  $("zoomIn").disabled = zoom >= 4;
  $("zoomOut").disabled = zoom <= 1;
}
$("zoomIn").onclick = () => setZoom(Math.min(4, zoom + 0.5));
$("zoomOut").onclick = () => setZoom(Math.max(1, zoom - 0.5));
for (const button of fieldButtons) button.onclick = () => {
  activeField = button.dataset.field;
  const label = form.elements.namedItem(activeField).labels[0].textContent;
  $("pickerTitle").textContent = label + "の範囲指定";
  $("pickerStatus").textContent = "";
  pickerURL = sourceFile ? URL.createObjectURL(sourceFile) : null;
  $("pickerImage").src = pickerURL || photo;
  picker.showModal();
  document.documentElement.classList.add("picker-open");
  setZoom(1);
  $("viewport").scrollTo(0, 0);
  clearRegion();
};
function closePicker() {
  document.documentElement.classList.remove("picker-open");
  picker.close();
  generation++;
  activeField = "";
  photoBusy = false;
  $("pickerImage").removeAttribute("src");
  if (pickerURL) URL.revokeObjectURL(pickerURL);
  pickerURL = null;
  clearRegion();
}
$("closePicker").onclick = closePicker;
picker.oncancel = event => {
  event.preventDefault();
  closePicker();
};
function resetGesture() {
  pointers.clear();
  drag = null;
  pinch = null;
  draft = null;
}
// 写真上のタッチ移動は選択・パンに使い、ダイアログ内外のスクロールに渡さない。
view.addEventListener("touchmove", event => {
  if (event.cancelable) event.preventDefault();
}, {passive:false});

function imagePoint(point) {
  const rect = $("pickerImage").getBoundingClientRect();
  return {
    x: Math.min(1, Math.max(0, (point.x - rect.left) / (rect.width || 1))),
    y: Math.min(1, Math.max(0, (point.y - rect.top) / (rect.height || 1)))
  };
}
function boundsBetween(a, b) {
  return {x:Math.min(a.x,b.x), y:Math.min(a.y,b.y), width:Math.abs(a.x-b.x), height:Math.abs(a.y-b.y)};
}
function fingerPair() {
  const [a,b] = pointers.values();
  return {center:{x:(a.x+b.x)/2, y:(a.y+b.y)/2}, distance:Math.max(1, Math.hypot(a.x-b.x,a.y-b.y))};
}
view.onpointerdown = e => {
  if (!activeField || photoBusy || e.button !== 0 || !$("pickerImage").naturalWidth) return;
  e.preventDefault();
  const point = {x:e.clientX, y:e.clientY};
  view.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, point);
  $("pickerStatus").textContent = "";
  if (pointers.size === 1) {
    drag = {start:point, corner:imagePoint(point), moved:false};
  } else if (pointers.size === 2) {
    const pair = fingerPair();
    pinch = {zoom, distance:pair.distance, anchor:imagePoint(pair.center)};
    drag = null;
    draft = null;
    updateRegionUI();
  }
};
view.onpointermove = e => {
  if (!pointers.has(e.pointerId)) return;
  const point = {x:e.clientX, y:e.clientY};
  pointers.set(e.pointerId, point);
  if (pinch && pointers.size === 2) {
    const pair = fingerPair();
    setZoom(pinch.zoom * pair.distance / pinch.distance, pinch.anchor, pair.center);
  } else if (drag) {
    const dx = point.x - drag.start.x, dy = point.y - drag.start.y;
    if (drag.moved || Math.hypot(dx, dy) >= 4) {
      drag.moved = true;
      draft = boundsBetween(drag.corner, imagePoint(point));
      updateRegionUI();
    }
  }
};
view.onpointerup = e => {
  if (!pointers.delete(e.pointerId)) return;
  if (drag) {
    const end = imagePoint({x:e.clientX, y:e.clientY});
    if (drag.moved || firstCorner) {
      const bounds = boundsBetween(drag.moved ? drag.corner : firstCorner, end);
      const rect = $("pickerImage").getBoundingClientRect();
      if (bounds.width * rect.width >= 4 && bounds.height * rect.height >= 4) {
        region = bounds;
        firstCorner = null;
      } else {
        $("pickerStatus").textContent = "範囲が小さいため、文字を囲むように選び直してください。";
      }
    } else {
      firstCorner = end;
      region = null;
    }
  }
  // ピンチ後に残った指は、新しい選択の始点にしない。
  pinch = null;
  drag = null;
  draft = null;
  updateRegionUI();
};
view.onpointercancel = view.onlostpointercapture = e => {
  if (!pointers.has(e.pointerId)) return;
  resetGesture();
  updateRegionUI();
};
let generation = 0;
let library;
let cards = [];
const collator = new Intl.Collator("ja", {numeric:true, sensitivity:"base"});
const listOptions = [$("sortKey"), $("sortDir"), $("thumbMode")];
const settingsKey = "meishi-list-options-v1";
try {
  const saved = JSON.parse(localStorage.getItem(settingsKey) || "{}");
  for (const select of listOptions) {
    if (Array.from(select.options).some(option => option.value === saved[select.id])) select.value = saved[select.id];
  }
} catch { /* 表示設定を読めない場合は初期値を使う。 */ }
for (const select of listOptions) select.onchange = () => {
  try { localStorage.setItem(settingsKey, JSON.stringify(Object.fromEntries(listOptions.map(s => [s.id, s.value])))); }
  catch { /* 容量不足でも現在の一覧表示には反映する。 */ }
  render();
};
function readCards() {
  const result = JSON.parse(localStorage.getItem(KEY) || "[]");
  if (!Array.isArray(result)) throw new Error("保存形式エラー");
  return result;
}
function refresh() {
  try { cards = readCards(); }
  catch { alert("保存データを読み込めませんでした。"); }
  render();
}
function render() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1).getTime();
  const end = new Date(today.getFullYear(), today.getMonth()+1, 1).getTime();
  $("totalCards").textContent = cards.length;
  $("totalCompanies").textContent = new Set(cards.map(c => (c.company || "").normalize("NFKC").trim()).filter(Boolean)).size;
  $("monthCards").textContent = cards.filter(c => c.createdAt >= start && c.createdAt < end).length;
  const q = $("searchBox").value.trim().toLocaleLowerCase();
  // TODO(確認事項) タグ・グループは設けず、氏名・会社名・部署を検索する。
  const hits = cards.filter(c => ["name", "company", "dept"].some(k => (c[k] || "").toLocaleLowerCase().includes(q)));
  const key = $("sortKey").value;
  if (key === "createdAt") {
    // 記録日時のない旧版の名刺は、元の配列が登録の新しい順。
    if ($("sortDir").value === "asc") hits.reverse();
    const direction = $("sortDir").value === "asc" ? 1 : -1;
    hits.sort((a,b) => direction * ((a.createdAt ?? 0) - (b.createdAt ?? 0)));
  } else {
    const direction = $("sortDir").value === "asc" ? 1 : -1;
    hits.sort((a,b) => direction * collator.compare(a[key] || "", b[key] || ""));
  }
  $("count").textContent = q ? hits.length + " 件の検索結果" : cards.length + " 件の名刺";
  $("exportAllBtn").disabled = !cards.length;
  $("backupBtn").disabled = !cards.length;
  $("emptyMsg").hidden = !!hits.length;
  $("emptyAdd").hidden = !!q;
  $("count").hidden = !q;
  $("emptyTitle").textContent = q ? "該当する名刺がありません" : "まだ名刺がありません";
  $("emptyHint").textContent = q ? "別の氏名・会社名・部署で検索してください。" : "「名刺を追加」から、写真または手入力で登録できます。";
  const list = $("cardList");
  list.replaceChildren();
  for (const c of hits) {
    const row = document.createElement("button");
    row.className = "card";
    if ($("thumbMode").value === "show") {
      const thumb = document.createElement(c.photo ? "img" : "span");
      thumb.className = "thumb";
      if (c.photo) { thumb.src = c.photo; thumb.alt = ""; }
      else { thumb.textContent = Array.from(c.name || c.company || "名")[0]; thumb.setAttribute("aria-hidden", "true"); }
      row.append(thumb);
    }
    const body = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = c.name || "（氏名なし）";
    const detail = document.createElement("small");
    detail.textContent = [c.company, c.dept, c.title].filter(Boolean).join(" / ");
    body.append(name, detail);
    row.append(body);
    row.onclick = () => openEditor(c);
    list.append(row);
  }
}
function showEditor(open) {
  $("listView").hidden = open;
  $("editView").hidden = !open;
  window.scrollTo(0, 0);
  (open ? $("editHeading") : $("addBtn")).focus({preventScroll:true});
}
function openEditor(c = {}) {
  generation++;
  form.reset();
  editingId = c.id ?? null;
  photo = c.photo || null;
  sourceFile = null;
  for (const k of fields) form.elements.namedItem(k).value = c[k] || "";
  $("photoPreview").hidden = !photo;
  if (photo) $("photoPreview").src = photo;
  else $("photoPreview").removeAttribute("src");
  $("ocrStatus").textContent = "";
  photoBusy = false;
  clearRegion();
  $("saveBtn").disabled = false;
  $("deleteBtn").hidden = editingId === null;
  $("editHeading").textContent = editingId === null ? "名刺を追加" : "名刺を編集";
  showEditor(true);
}
function closeEditor() {
  generation++;
  sourceFile = null;
  refresh();
  showEditor(false);
}
async function resizePhoto(file, maxEdge, bounds = {x:0, y:0, width:1, height:1}) {
  const img = new Image();
  const url = typeof file === "string" ? file : URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const width = img.naturalWidth * bounds.width, height = img.naturalHeight * bounds.height;
    const scale = Math.min(1, maxEdge / Math.max(width, height));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(width * scale));
    cv.height = Math.max(1, Math.round(height * scale));
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, img.naturalWidth * bounds.x, img.naturalHeight * bounds.y, width, height, 0, 0, cv.width, cv.height);
    return cv;
  } finally { if (typeof file !== "string") URL.revokeObjectURL(url); }
}
// TODO(確認事項) 写真は名刺の表面1枚のみ。
async function usePhoto(file) {
  const token = ++generation;
  photoBusy = $("saveBtn").disabled = true;
  clearRegion();
  $("ocrStatus").textContent = "写真を準備中…";
  try {
    const canvas = await resizePhoto(file, 900);
    if (token !== generation) return;
    const image = canvas.toDataURL("image/jpeg", 0.72);
    sourceFile = file;
    photo = image;
    $("photoPreview").src = image;
    $("photoPreview").hidden = false;
    $("ocrStatus").textContent = "";
  } catch {
    if (token === generation) $("ocrStatus").textContent = "この写真を開けませんでした。別の画像を選んでください。";
  } finally {
    if (token === generation) {
      $("saveBtn").disabled = false;
      photoBusy = false;
      updateRegionUI();
    }
  }
}
$("photoInput").onchange = e => {
  const file = e.target.files[0];
  e.target.value = "";
  if (file) return usePhoto(file);
};

const camera = $("camera");
const video = $("liveVideo");
let cameraSession = 0;
function stopCamera() {
  cameraSession++;
  if (video.srcObject) {
    for (const track of video.srcObject.getTracks()) track.stop();
    video.srcObject = null;
  }
  camera.close();
}
$("closeCamera").onclick = stopCamera;
camera.oncancel = e => { e.preventDefault(); stopCamera(); };
window.addEventListener("pagehide", stopCamera);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && camera.open && video.srcObject) stopCamera();
});
async function openGridCamera() {
  const session = ++cameraSession;
  $("cameraFrame").hidden = true;
  $("takePhoto").disabled = true;
  $("cameraStatus").textContent = "カメラを起動中…";
  camera.showModal();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio:false, video:{facingMode:{ideal:"environment"}, width:{ideal:2560}, height:{ideal:1920}}
    });
    if (session !== cameraSession || document.hidden) {
      stream.getTracks().forEach(track => track.stop());
      if (session === cameraSession) stopCamera();
      return;
    }
    video.srcObject = stream;
    $("cameraFrame").hidden = false;
    await video.play();
    if (session !== cameraSession) return;
    $("cameraStatus").textContent = "名刺の辺をグリッドに合わせて撮影してください。";
    $("takePhoto").disabled = false;
  } catch {
    if (session !== cameraSession) return;
    stopCamera();
    $("ocrStatus").textContent = "カメラを起動できませんでした。カメラの使用許可を確認するか、「写真を選択」を使ってください。";
  }
}
$("takePhoto").onclick = async () => {
  const session = cameraSession;
  $("takePhoto").disabled = true;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", 0.95));
    if (session !== cameraSession) return;
    if (!blob) throw new Error("画像を取得できませんでした");
    stopCamera();
    await usePhoto(blob);
  } catch {
    if (session !== cameraSession) return;
    $("cameraStatus").textContent = "撮影できませんでした。もう一度撮影してください。";
    $("takePhoto").disabled = false;
  }
};
function compactJapanese(text) {
  return text.replace(/([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー])\s+(?=[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー])/gu, "$1");
}
function parseCard(text) {
  const lines = text.normalize("NFKC").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const joined = lines.join("\n");
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/;
  const tel = /0\d{1,4}[- ]\d{1,4}[- ]\d{3,4}/;
  const digits = /0\d{9,10}/;
  const postal = /(?:〒[ \t]*)?\d{3}-\d{4}/;
  const company = /株式会社|有限会社|合同会社|一般社団法人|医療法人|\((?:株|有|同)\)/;
  const address = /(?:北海道|東京都|京都府|大阪府|[一-龠々]{2,3}県).*?[市区町村]/;
  // 日本語文字間のOCR由来の空白を詰める。英字の社名内の空白は残す。
  const normalized = lines.map(compactJapanese);
  const addr = normalized.find(l => address.test(l));
  const zip = joined.match(postal)?.[0].replace(/[〒\s]/g, "");
  const role = /代表取締役(?:社長|会長)?|取締役(?:社長|会長)?|執行役員|代表社員|代表理事|代表|社長|会長|(?:本部|事業部|営業部|部|課|室|所|支店|係)長|主任|マネージャー/;
  const orgUnit = /(?:本部|事業部|営業部|開発部|総務部|人事部|部門|部|課|室|支店|支社|事業所|営業所|センター|チーム)$/;
  const contact = /@|https?:|www\.|[\w-]+\.[a-z]{2,}|TEL|FAX|電話|携帯|URL/i;
  const nameShape = /^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}々ー・\s]{2,20}$/u;
  let name, rank = 0;
  for (const [i, line] of lines.entries()) {
    const compact = normalized[i];
    if ([company, address, postal, contact, tel, digits].some(rx => rx.test(compact))) continue;
    const labeled = /^氏名\s*[:：]?\s*/.test(compact);
    let candidate = labeled ? compact.replace(/^氏名\s*[:：]?\s*/, "") : line;
    // 役職が氏名と同じ行にある場合は、役職を除いた部分だけを候補にする。
    const clean = compactJapanese(candidate);
    const title = role.exec(clean);
    if (title) {
      const before = clean.slice(0, title.index).trim();
      const after = clean.slice(title.index + title[0].length).trim();
      if (before && after && !orgUnit.test(before)) continue;
      if (after) candidate = after;
      else {
        const lastToken = candidate.trim().split(/\s+/).pop();
        if (lastToken !== title[0]) continue;
        candidate = candidate.slice(0, candidate.lastIndexOf(lastToken)).trim();
      }
    }
    if (!candidate || orgUnit.test(compactJapanese(candidate)) || candidate.length > 20) continue;
    const jp = nameShape.test(candidate);
    const latin = /^[A-Za-z][A-Za-z.'-]+(?:\s+[A-Za-z][A-Za-z.'-]+)+$/.test(candidate);
    if (!jp && !latin) continue;
    const score = labeled ? 5 : title ? 4 : jp && /\p{Script=Han}/u.test(candidate) ? 3 : jp ? 2 : 1;
    if (score >= rank) { name = candidate; rank = score; }
  }
  return {raw:text, name, company:normalized.find(l => company.test(l)), email:joined.match(email)?.[0],
    tel:joined.match(tel)?.[0] || joined.match(digits)?.[0],
    address:addr && (zip ? "〒" + zip + " " : "") + addr.replace(postal, "").trim()};
}
function loadOCR() {
  if (!library) library = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
    script.onload = () => resolve(window.Tesseract);
    script.onerror = () => { library = null; script.remove(); reject(new Error("OCR取得エラー")); };
    document.head.append(script);
  });
  return library;
}
async function recognizePhoto(mode) {
  const status = mode ? $("pickerStatus") : $("ocrStatus");
  if (photoBusy || !photo || (mode && !region)) return;
  const target = mode && form.elements.namedItem(mode);
  const token = ++generation;
  photoBusy = true;
  updateRegionUI();
  status.textContent = "文字認識を準備中… 0%（初回は辞書を取得します）";
  let worker;
  try {
    const ocr = await loadOCR();
    if (token !== generation) return;
    worker = await ocr.createWorker("jpn+eng", 1, {logger(m) {
      if (token === generation && m.status === "recognizing text")
        status.textContent = "読み取り中… " + Math.round(m.progress * 100) + "%";
    }});
    if (token !== generation) return;
    const input = sourceFile || mode ? await resizePhoto(sourceFile || photo, 1800, region || undefined) : photo;
    if (token !== generation) return;
    const {data} = await worker.recognize(input);
    if (token !== generation) return;
    if (target) {
      const line = data.text.trim().replace(/\s+/g, " ");
      let result = line;
      if (["company", "dept", "title"].includes(mode)) result = compactJapanese(line);
      if (mode === "memo" || mode === "address") result = data.text.trim();
      if (mode === "tel" || mode === "email") result = parseCard(line)[mode] || line;
      if (!result) {
        status.textContent = "文字を検出できませんでした。少し余白を含めて選び直してください。";
        return;
      }
      if (target.value && !confirm(target.labels[0].textContent + "を上書きしますか？\n\n現在の入力\n" + target.value + "\n\n今回の読み取り結果\n" + result)) {
        status.textContent = "現在の入力を保持しました。";
        return;
      }
      target.value = result;
      closePicker();
      return;
    }
    for (const [k,v] of Object.entries(parseCard(data.text))) {
      const field = form.elements.namedItem(k);
      if (k === "raw" || (v && !field.value.trim())) field.value = v;
    }
    $("ocrStatus").textContent = "読み取り完了（100%）。内容を確認してください。";
  } catch {
    if (token === generation) status.textContent = "読み取れませんでした。通信状況と写真を確認してください。";
  } finally {
    if (token === generation) {
      photoBusy = false;
      updateRegionUI();
    }
    if (worker) await worker.terminate();
  }
}
$("readRegion").onclick = () => recognizePhoto(activeField);
$("ocrBtn").onclick = () => recognizePhoto("");
function persist(remove = false) {
  try {
    const next = readCards();
    const index = next.findIndex(c => c.id === editingId);
    if (editingId !== null && index < 0) { alert("この名刺はすでに削除されています。"); return; }
    if (remove) next.splice(index, 1);
    else {
      const data = {id:editingId ?? crypto.randomUUID(), photo};
      for (const k of fields) data[k] = form.elements.namedItem(k).value.trim();
      data.createdAt = index < 0 ? Date.now() : next[index].createdAt;
      if (index < 0) next.unshift(data);
      else next[index] = data;
    }
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    alert("変更を保存できませんでした。端末の空き容量とブラウザの保存設定を確認してください。");
    return;
  }
  closeEditor();
}
form.onsubmit = e => { e.preventDefault(); persist(); };
$("deleteBtn").onclick = () => { if (confirm("この名刺を削除しますか？")) persist(true); };
$("cancelBtn").onclick = closeEditor;
$("addBtn").onclick = () => openEditor();
$("emptyAdd").onclick = () => openEditor();
$("listTop").onclick = () => window.scrollTo(0, 0);
$("helpBtn").onclick = () => $("help").showModal();
$("closeHelp").onclick = () => $("help").close();
$("searchBox").oninput = render;
window.addEventListener("storage", e => { if (!e.key || e.key === KEY) refresh(); });

function vText(value = "") {
  return value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/[,;]/g, "\\$&");
}
function foldLine(line) {
  let out = "", size = 0;
  const encoder = new TextEncoder();
  for (const ch of line) {
    const bytes = encoder.encode(ch).length;
    if (size + bytes > 75) { out += "\r\n "; size = 1; }
    out += ch;
    size += bytes;
  }
  return out;
}
function toVCard(c) {
  const name = vText(c.name || c.company || "氏名なし");
  return ["BEGIN:VCARD","VERSION:3.0","FN:" + name,"N:" + name + ";;;;",
    "ORG:" + vText(c.company) + ";" + vText(c.dept), "TITLE:" + vText(c.title),
    "TEL:" + vText(c.tel), "EMAIL:" + vText(c.email), "ADR:;;" + vText(c.address) + ";;;;",
    "NOTE:" + vText(c.memo), "END:VCARD"].map(foldLine).join("\r\n") + "\r\n";
}
// TODO(確認事項) 検索中も全件を1つのvCardに書き出す。
$("exportAllBtn").onclick = () => {
  const blob = new Blob(cards.map(toVCard), {type:"text/vcard;charset=utf-8"});
  downloadFile(blob, "meishi.vcf");
};
function downloadFile(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
$("backupBtn").onclick = () => {
  try {
    const backup = {format:"meishi-backup", version:1, cards:readCards()};
    const blob = new Blob([JSON.stringify(backup)], {type:"application/json"});
    downloadFile(blob, "meishi-backup-" + new Date().toISOString().slice(0,10) + ".json");
  } catch { $("restoreStatus").textContent = "名刺データを読み出せませんでした。"; }
};
function decodeBackup(text) {
  const data = JSON.parse(text);
  if (data?.format !== "meishi-backup" || data.version !== 1 || !Array.isArray(data.cards)) throw new Error();
  const ids = new Set();
  return data.cards.map(card => {
    if (!card || !(Number.isSafeInteger(card.id) || (typeof card.id === "string" && card.id.trim())) ||
        ids.has(card.id) || fields.some(k => typeof card[k] !== "string")) throw new Error();
    if (card.photo != null && card.photo !== "" &&
        !(typeof card.photo === "string" && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/i.test(card.photo))) throw new Error();
    if (card.createdAt != null && !(Number.isSafeInteger(card.createdAt) && card.createdAt >= 0)) throw new Error();
    ids.add(card.id);
    const restored = {id:card.id, photo:card.photo || null};
    if (card.createdAt != null) restored.createdAt = card.createdAt;
    for (const k of fields) restored[k] = card[k];
    return restored;
  });
}
$("restoreFile").onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = "";
  const status = $("restoreStatus");
  let incoming;
  try { incoming = decodeBackup(await file.text()); }
  catch { status.textContent = "読み込めませんでした。名刺管理で保存したバックアップJSONを選んでください。"; return; }
  try {
    const current = readCards();
    const existing = new Set(current.map(c => c.id));
    const additions = incoming.filter(c => !existing.has(c.id));
    const updated = incoming.length - additions.length;
    if (!incoming.length) { status.textContent = "ファイルに名刺がありません。"; return; }
    const summary = "新規 " + additions.length + " 件、同じIDの名刺を更新 " + updated + " 件";
    if (!confirm(summary + "。バックアップを取り込みますか？")) {
      status.textContent = "取り込みをキャンセルしました。";
      return;
    }
    const restored = new Map(incoming.map(c => [c.id,c]));
    const merged = additions.concat(current.map(c => restored.get(c.id) ?? c));
    localStorage.setItem(KEY, JSON.stringify(merged));
    cards = merged;
    render();
    status.textContent = "取り込み完了。" + summary + "。";
  } catch { status.textContent = "取り込みを保存できませんでした。ブラウザの保存容量と設定を確認してください。"; }
};
refresh();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {
  $("offlineNotice").hidden = false;
});
