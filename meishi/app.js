"use strict";
const KEY = "meishi-cards-v1";
let cards = [];
try { cards = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { cards = []; }

const $ = (id) => document.getElementById(id);
const listView = $("listView"), editView = $("editView");
let editingId = null;
let photoData = null;

function save() { localStorage.setItem(KEY, JSON.stringify(cards)); }

function render() {
  const q = $("searchBox").value.trim().toLowerCase();
  const list = $("cardList");
  list.innerHTML = "";
  const hits = cards.filter(c =>
    !q || (c.name + c.company + c.dept).toLowerCase().includes(q));
  $("emptyMsg").hidden = hits.length > 0;
  for (const c of hits) {
    const div = document.createElement("div");
    div.className = "card";
    const img = document.createElement("img");
    img.src = c.photo || ""; img.alt = "";
    const body = document.createElement("div");
    const nm = document.createElement("div");
    nm.className = "name"; nm.textContent = c.name || "（氏名なし）";
    const cp = document.createElement("div");
    cp.className = "company"; cp.textContent = [c.company, c.dept, c.title].filter(Boolean).join(" ");
    body.append(nm, cp); div.append(img, body);
    div.onclick = () => openEdit(c.id);
    list.appendChild(div);
  }
}

function show(view) {
  listView.hidden = view !== "list";
  editView.hidden = view !== "edit";
  $("addBtn").style.display = view === "list" ? "" : "none";
}

function openEdit(id) {
  editingId = id;
  const c = cards.find(x => x.id === id);
  const f = $("cardForm");
  f.reset();
  photoData = c.photo || null;
  $("photoPreview").hidden = !photoData;
  if (photoData) $("photoPreview").src = photoData;
  $("ocrBtn").disabled = !photoData;
  $("ocrStatus").textContent = "";
  for (const k of ["name","company","dept","title","tel","email","address","memo","raw"]) {
    f.elements[k].value = c[k] || "";
  }
  $("deleteBtn").hidden = false;
  show("edit");
}

function openNew() {
  editingId = null;
  photoData = null;
  $("cardForm").reset();
  $("photoPreview").hidden = true;
  $("ocrBtn").disabled = true;
  $("ocrStatus").textContent = "";
  $("deleteBtn").hidden = true;
  show("edit");
}

// 画像を縮小して dataURL 化（保存容量の節約）
function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const max = 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(img.width * scale);
      cv.height = Math.round(img.height * scale);
      cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(img.src);
      resolve(cv.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

$("photoInput").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  photoData = await shrinkImage(file);
  $("photoPreview").src = photoData;
  $("photoPreview").hidden = false;
  $("ocrBtn").disabled = false;
});

// OCR結果から項目を推定する
function parseCard(text) {
  const out = { raw: text };
  const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  if (email) out.email = email[0];
  const tel = text.match(/0\d{1,4}[- ]\d{1,4}[- ]\d{3,4}/) || text.match(/0\d{9,10}/);
  if (tel) out.tel = tel[0];
  const postal = text.match(/〒?\s?\d{3}-\d{4}/);
  const lines = text.split(/\n/).map(s => s.trim()).filter(Boolean);
  const addrLine = lines.find(l => /(都|道|府|県)/.test(l) && /(市|区|町|村)/.test(l));
  if (addrLine) out.address = (postal ? "〒" + postal[0].replace(/〒|\s/g, "") + " " : "") + addrLine;
  const company = lines.find(l => /(株式会社|有限会社|合同会社|一般社団法人|医療法人)/.test(l));
  if (company) out.company = company;
  const candidates = lines.filter(l =>
    l !== company && l !== addrLine &&
    !/@/.test(l) && !/^\d+$/.test(l) &&
    !/(TEL|FAX|電話|携帯|URL|http)/i.test(l) && l.length <= 20);
  if (candidates.length) out.name = candidates[candidates.length - 1];
  return out;
}

$("ocrBtn").addEventListener("click", async () => {
  if (!photoData || typeof Tesseract === "undefined") return;
  $("ocrBtn").disabled = true;
  $("ocrStatus").textContent = "読み取り中…（初回は日本語データの取得で時間がかかります）";
  try {
    const res = await Tesseract.recognize(photoData, "jpn+eng", {
      logger: (m) => {
        if (m.status === "recognizing text") {
          $("ocrStatus").textContent = "読み取り中… " + Math.round(m.progress * 100) + "%";
        }
      }
    });
    const parsed = parseCard(res.data.text);
    const f = $("cardForm");
    for (const k of ["name","company","tel","email","address","raw"]) {
      if (parsed[k]) f.elements[k].value = parsed[k];
    }
    $("ocrStatus").textContent = "読み取り完了。間違いは手で直して保存してください。";
  } catch (err) {
    $("ocrStatus").textContent = "読み取りに失敗しました。通信環境を確認してください。";
  }
  $("ocrBtn").disabled = false;
});

$("cardForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target;
  const data = { photo: photoData };
  for (const k of ["name","company","dept","title","tel","email","address","memo","raw"]) {
    data[k] = f.elements[k].value.trim();
  }
  if (editingId) {
    Object.assign(cards.find(x => x.id === editingId), data);
  } else {
    cards.unshift({ id: Date.now(), ...data });
  }
  try { save(); }
  catch { alert("保存容量がいっぱいです。古い名刺を削除してください。"); return; }
  render(); show("list");
});

$("cancelBtn").onclick = () => { render(); show("list"); };
$("deleteBtn").onclick = () => {
  if (!confirm("この名刺を削除しますか？")) return;
  cards = cards.filter(x => x.id !== editingId);
  save(); render(); show("list");
};
$("addBtn").onclick = openNew;
$("searchBox").addEventListener("input", render);

function toVCard(c) {
  return ["BEGIN:VCARD", "VERSION:3.0",
    "FN:" + (c.name || ""), "ORG:" + (c.company || ""),
    "TITLE:" + (c.title || ""), "TEL:" + (c.tel || ""),
    "EMAIL:" + (c.email || ""), "ADR:;;" + (c.address || "") + ";;;;",
    "NOTE:" + (c.memo || ""), "END:VCARD"].join("\r\n");
}
$("exportAllBtn").onclick = () => {
  if (!cards.length) { alert("名刺がありません。"); return; }
  const blob = new Blob([cards.map(toVCard).join("\r\n")], { type: "text/vcard" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "meishi.vcf";
  a.click();
  URL.revokeObjectURL(a.href);
};

render(); show("list");
