"use strict";
const KEY = "meishi-cards-v1";
const fields = ["name", "company", "dept", "title", "tel", "email", "address", "memo", "raw"];
const $ = id => document.getElementById(id);
const form = $("cardForm");
let editingId = null;
let photo = null;
let generation = 0;
let library;
let cards = [];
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
  const q = $("searchBox").value.trim().toLocaleLowerCase();
  // TODO(確認事項) タグ・グループは設けず、氏名・会社名・部署を検索する。
  const hits = cards.filter(c => ["name", "company", "dept"].some(k => (c[k] || "").toLocaleLowerCase().includes(q)));
  $("count").textContent = q ? hits.length + " 件の検索結果" : cards.length + " 件の名刺";
  $("exportAllBtn").disabled = !cards.length;
  $("emptyMsg").hidden = !!hits.length;
  $("emptyTitle").textContent = q ? "該当する名刺がありません" : "まだ名刺がありません";
  $("emptyHint").textContent = q ? "別の氏名・会社名・部署で検索してください。" : "「名刺を追加」から、写真または手入力で登録できます。";
  const list = $("cardList");
  list.replaceChildren();
  for (const c of hits) {
    const row = document.createElement("button");
    row.className = "card";
    const thumb = document.createElement(c.photo ? "img" : "span");
    thumb.className = "thumb";
    if (c.photo) { thumb.src = c.photo; thumb.alt = ""; }
    else { thumb.textContent = Array.from(c.name || c.company || "名")[0]; thumb.setAttribute("aria-hidden", "true"); }
    const body = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = c.name || "（氏名なし）";
    const detail = document.createElement("small");
    detail.textContent = [c.company, c.dept, c.title].filter(Boolean).join(" / ");
    body.append(name, detail);
    row.append(thumb, body);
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
  for (const k of fields) form.elements.namedItem(k).value = c[k] || "";
  $("photoPreview").hidden = !photo;
  if (photo) $("photoPreview").src = photo;
  else $("photoPreview").removeAttribute("src");
  $("ocrStatus").textContent = "";
  $("ocrBtn").disabled = !photo;
  $("saveBtn").disabled = false;
  $("deleteBtn").hidden = editingId === null;
  $("editHeading").textContent = editingId === null ? "名刺を追加" : "名刺を編集";
  showEditor(true);
}
function closeEditor() {
  generation++;
  refresh();
  showEditor(false);
}
async function shrinkImage(file) {
  const img = new Image();
  const url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(img.naturalWidth * scale));
    cv.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL("image/jpeg", 0.72);
  } finally { URL.revokeObjectURL(url); }
}
// TODO(確認事項) 写真は名刺の表面1枚のみ。
$("photoInput").onchange = async e => {
  const file = e.target.files[0];
  if (!file) return;
  const token = ++generation;
  $("ocrBtn").disabled = $("saveBtn").disabled = true;
  $("ocrStatus").textContent = "写真を準備中…";
  try {
    const image = await shrinkImage(file);
    if (token !== generation) return;
    photo = image;
    $("photoPreview").src = image;
    $("photoPreview").hidden = false;
    $("ocrStatus").textContent = "";
  } catch {
    if (token === generation) $("ocrStatus").textContent = "この写真を開けませんでした。別の画像を選んでください。";
  } finally {
    if (token === generation) {
      $("saveBtn").disabled = false;
      $("ocrBtn").disabled = !photo;
      e.target.value = "";
    }
  }
};
function parseCard(text) {
  const lines = text.normalize("NFKC").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const joined = lines.join("\n");
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/;
  const tel = /0\d{1,4}[- ]\d{1,4}[- ]\d{3,4}/;
  const digits = /0\d{9,10}/;
  const postal = /(?:〒[ \t]*)?\d{3}-\d{4}/;
  const company = /株式会社|有限会社|合同会社|一般社団法人|医療法人/;
  const address = /(?:北海道|東京都|京都府|大阪府|[一-龠々]{2,3}県).*?[市区町村]/;
  const addr = lines.find(l => address.test(l));
  const zip = joined.match(postal)?.[0].replace(/[〒\s]/g, "");
  const candidates = lines.filter(l => l.length <= 20 && ![company, address, postal, tel, digits, /@|https?:|www\.|[\w-]+\.[a-z]{2,}|TEL|FAX|電話|携帯|URL/i].some(rx => rx.test(l)));
  return {raw:text, name:candidates.pop(), company:lines.find(l => company.test(l)), email:joined.match(email)?.[0],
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
$("ocrBtn").onclick = async () => {
  const token = ++generation;
  $("ocrBtn").disabled = true;
  $("ocrStatus").textContent = "文字認識を準備中… 0%（初回は辞書を取得します）";
  let worker;
  try {
    const ocr = await loadOCR();
    if (token !== generation) return;
    worker = await ocr.createWorker("jpn+eng", 1, {logger(m) {
      if (token === generation && m.status === "recognizing text")
        $("ocrStatus").textContent = "読み取り中… " + Math.round(m.progress * 100) + "%";
    }});
    if (token !== generation) return;
    const {data} = await worker.recognize(photo);
    if (token !== generation) return;
    for (const [k,v] of Object.entries(parseCard(data.text))) {
      const field = form.elements.namedItem(k);
      if (k === "raw" || (v && !field.value.trim())) field.value = v;
    }
    $("ocrStatus").textContent = "読み取り完了（100%）。内容を確認してください。";
  } catch {
    if (token === generation) $("ocrStatus").textContent = "読み取れませんでした。通信状況と写真を確認してください。";
  } finally {
    if (token === generation) $("ocrBtn").disabled = !photo;
    if (worker) await worker.terminate();
  }
};
function persist(remove = false) {
  try {
    const next = readCards();
    const index = next.findIndex(c => c.id === editingId);
    if (editingId !== null && index < 0) { alert("この名刺はすでに削除されています。"); return; }
    if (remove) next.splice(index, 1);
    else {
      const data = {id:editingId ?? crypto.randomUUID(), photo};
      for (const k of fields) data[k] = form.elements.namedItem(k).value.trim();
      // TODO(確認事項) 登録の新しい順のみ。編集しても位置は維持する。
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
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "meishi.vcf";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
refresh();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {
  $("offlineNotice").hidden = false;
});
