"use strict";
// 新規アプリのひな形。保存キーは必ずアプリ専用の接頭辞に変えること（例: myapp-data-v1）
const KEY = "myapp-data-v1";

let data = [];
try { data = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { data = []; }

function save() { localStorage.setItem(KEY, JSON.stringify(data)); }

// ここにアプリの処理を書く
