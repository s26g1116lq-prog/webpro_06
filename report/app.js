"use strict";
const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.set("views", __dirname + "/views");
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// ===== 共通の関数 =====

// 文字が入力されているか調べる
function isFilled(value) {
  return typeof value === "string" && value.trim() !== "";
}

// 0以上の数値として読めるか調べる
function isNumber(value) {
  return isFilled(value) && Number(value) >= 0 && Number.isFinite(Number(value));
}

// エラーページを表示する
function showError(res, status, message, back) {
  res.status(status).render("error", { message: message, back: back });
}

// トップページ
app.get("/", (req, res) => {
  res.redirect("/public/index.html");
});


// ===== 小田急線の駅（odakyu） =====

let stations = [
  { id: 1, code: "OH01", name: "新宿", kana: "しんじゅく", change: "JR各線，京王線，東京メトロ丸ノ内線，都営地下鉄", rapid: "停車" },
  { id: 2, code: "OH05", name: "代々木上原", kana: "よよぎうえはら", change: "東京メトロ千代田線", rapid: "停車" },
  { id: 3, code: "OH07", name: "下北沢", kana: "しもきたざわ", change: "京王井の頭線", rapid: "停車" },
  { id: 4, code: "OH11", name: "経堂", kana: "きょうどう", change: "", rapid: "通過" },
  { id: 5, code: "OH14", name: "成城学園前", kana: "せいじょうがくえんまえ", change: "", rapid: "通過" },
  { id: 6, code: "OH18", name: "登戸", kana: "のぼりと", change: "JR南武線", rapid: "停車" },
  { id: 7, code: "OH27", name: "町田", kana: "まちだ", change: "JR横浜線", rapid: "停車" },
];
let nextOdakyuId = 8;  // 次に追加するデータのID（削除しても番号を使い回さない）

// 入力された項目が正しいか調べる
function checkOdakyu(body) {
  return isFilled(body.code) &&
    isFilled(body.name) &&
    isFilled(body.kana) &&
    isFilled(body.rapid);
}

// 入力された項目からデータを作る（idは別に付ける）
function readOdakyu(body) {
  return {
    code: body.code,
    name: body.name,
    kana: body.kana,
    change: body.change || "",
    rapid: body.rapid,
  };
}

// 一覧
app.get("/odakyu", (req, res) => {
  res.render("odakyu", { data: stations });
});

// 新規登録フォーム（/odakyu/:id より前に書く）
app.get("/odakyu/create", (req, res) => {
  res.redirect("/public/odakyu_new.html");
});

// 編集フォーム
app.get("/odakyu/edit/:id", (req, res) => {
  const detail = stations.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された駅は見つかりません．", "/odakyu");
  res.render("odakyu_edit", { data: detail });
});

// 削除の確認ページ
app.get("/odakyu/delete/:id", (req, res) => {
  const detail = stations.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された駅は見つかりません．", "/odakyu");
  res.render("odakyu_delete", { data: detail });
});

// 詳細
app.get("/odakyu/:id", (req, res) => {
  const detail = stations.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された駅は見つかりません．", "/odakyu");
  res.render("odakyu_detail", { data: detail });
});

// 追加
app.post("/odakyu", (req, res) => {
  const body = req.body || {};
  if (!checkOdakyu(body)) return showError(res, 400, "入力内容が正しくありません．", "/odakyu/create");
  stations.push({ id: nextOdakyuId, ...readOdakyu(body) });
  nextOdakyuId += 1;
  res.redirect(303, "/odakyu");  // 再読み込みによる二重登録を防ぐ
});

// 変更
app.put("/odakyu/:id", (req, res) => {
  const body = req.body || {};
  const index = stations.findIndex((row) => row.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "指定された駅は見つかりません．" });
  if (!checkOdakyu(body)) return res.status(400).json({ message: "入力内容が正しくありません．" });
  stations[index] = { id: stations[index].id, ...readOdakyu(body) };
  res.json({ message: "変更しました．" });
});

// 削除
app.delete("/odakyu/:id", (req, res) => {
  const index = stations.findIndex((row) => row.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "指定された駅は見つかりません．" });
  stations.splice(index, 1);
  res.json({ message: "削除しました．" });
});


// ===== 太陽系の惑星（planet） =====

let planets = [
  { id: 1, name: "水星", type: "岩石惑星", diameter: 4879, distance: 57.9, period: 88.0 },
  { id: 2, name: "金星", type: "岩石惑星", diameter: 12104, distance: 108.2, period: 224.7 },
  { id: 3, name: "地球", type: "岩石惑星", diameter: 12756, distance: 149.6, period: 365.2 },
  { id: 4, name: "火星", type: "岩石惑星", diameter: 6792, distance: 228.0, period: 687.0 },
  { id: 5, name: "木星", type: "巨大ガス惑星", diameter: 142984, distance: 778.5, period: 4331 },
  { id: 6, name: "土星", type: "巨大ガス惑星", diameter: 120536, distance: 1432.0, period: 10747 },
  { id: 7, name: "天王星", type: "巨大氷惑星", diameter: 51118, distance: 2867.0, period: 30589 },
  { id: 8, name: "海王星", type: "巨大氷惑星", diameter: 49528, distance: 4515.0, period: 59800 },
];
let nextPlanetId = 9;  // 次に追加するデータのID（削除しても番号を使い回さない）

// 入力された項目が正しいか調べる
function checkPlanet(body) {
  return isFilled(body.name) &&
    isFilled(body.type) &&
    isNumber(body.diameter) &&
    isNumber(body.distance) &&
    isNumber(body.period);
}

// 入力された項目からデータを作る（idは別に付ける）
function readPlanet(body) {
  return {
    name: body.name,
    type: body.type,
    diameter: Number(body.diameter),
    distance: Number(body.distance),
    period: Number(body.period),
  };
}

// 一覧
app.get("/planet", (req, res) => {
  res.render("planet", { data: planets });
});

// 新規登録フォーム（/planet/:id より前に書く）
app.get("/planet/create", (req, res) => {
  res.redirect("/public/planet_new.html");
});

// 編集フォーム
app.get("/planet/edit/:id", (req, res) => {
  const detail = planets.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された惑星は見つかりません．", "/planet");
  res.render("planet_edit", { data: detail });
});

// 削除の確認ページ
app.get("/planet/delete/:id", (req, res) => {
  const detail = planets.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された惑星は見つかりません．", "/planet");
  res.render("planet_delete", { data: detail });
});

// 詳細
app.get("/planet/:id", (req, res) => {
  const detail = planets.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された惑星は見つかりません．", "/planet");
  res.render("planet_detail", { data: detail });
});

// 追加
app.post("/planet", (req, res) => {
  const body = req.body || {};
  if (!checkPlanet(body)) return showError(res, 400, "入力内容が正しくありません．", "/planet/create");
  planets.push({ id: nextPlanetId, ...readPlanet(body) });
  nextPlanetId += 1;
  res.redirect(303, "/planet");  // 再読み込みによる二重登録を防ぐ
});

// 変更
app.put("/planet/:id", (req, res) => {
  const body = req.body || {};
  const index = planets.findIndex((row) => row.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "指定された惑星は見つかりません．" });
  if (!checkPlanet(body)) return res.status(400).json({ message: "入力内容が正しくありません．" });
  planets[index] = { id: planets[index].id, ...readPlanet(body) };
  res.json({ message: "変更しました．" });
});

// 削除
app.delete("/planet/:id", (req, res) => {
  const index = planets.findIndex((row) => row.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "指定された惑星は見つかりません．" });
  planets.splice(index, 1);
  res.json({ message: "削除しました．" });
});


// ===== プログラミング言語（language） =====

let languages = [
  { id: 1, name: "C", year: 1972, designer: "Dennis Ritchie", typing: "静的", usage: "OS，組込み機器" },
  { id: 2, name: "Python", year: 1991, designer: "Guido van Rossum", typing: "動的", usage: "データ分析，機械学習" },
  { id: 3, name: "Java", year: 1995, designer: "James Gosling", typing: "静的", usage: "業務システム，Androidアプリ" },
  { id: 4, name: "JavaScript", year: 1995, designer: "Brendan Eich", typing: "動的", usage: "Webページ，Webサーバ" },
  { id: 5, name: "Ruby", year: 1995, designer: "まつもとゆきひろ", typing: "動的", usage: "Webアプリケーション" },
  { id: 6, name: "Go", year: 2009, designer: "Robert Griesemer，Rob Pike，Ken Thompson", typing: "静的", usage: "サーバ，ネットワークツール" },
];
let nextLanguageId = 7;  // 次に追加するデータのID（削除しても番号を使い回さない）

// 入力された項目が正しいか調べる
function checkLanguage(body) {
  return isFilled(body.name) &&
    isNumber(body.year) &&
    isFilled(body.designer) &&
    isFilled(body.typing) &&
    isFilled(body.usage);
}

// 入力された項目からデータを作る（idは別に付ける）
function readLanguage(body) {
  return {
    name: body.name,
    year: Number(body.year),
    designer: body.designer,
    typing: body.typing,
    usage: body.usage,
  };
}

// 一覧
app.get("/language", (req, res) => {
  res.render("language", { data: languages });
});

// 新規登録フォーム（/language/:id より前に書く）
app.get("/language/create", (req, res) => {
  res.redirect("/public/language_new.html");
});

// 編集フォーム
app.get("/language/edit/:id", (req, res) => {
  const detail = languages.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された言語は見つかりません．", "/language");
  res.render("language_edit", { data: detail });
});

// 削除の確認ページ
app.get("/language/delete/:id", (req, res) => {
  const detail = languages.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された言語は見つかりません．", "/language");
  res.render("language_delete", { data: detail });
});

// 詳細
app.get("/language/:id", (req, res) => {
  const detail = languages.find((row) => row.id === Number(req.params.id));
  if (!detail) return showError(res, 404, "指定された言語は見つかりません．", "/language");
  res.render("language_detail", { data: detail });
});

// 追加
app.post("/language", (req, res) => {
  const body = req.body || {};
  if (!checkLanguage(body)) return showError(res, 400, "入力内容が正しくありません．", "/language/create");
  languages.push({ id: nextLanguageId, ...readLanguage(body) });
  nextLanguageId += 1;
  res.redirect(303, "/language");  // 再読み込みによる二重登録を防ぐ
});

// 変更
app.put("/language/:id", (req, res) => {
  const body = req.body || {};
  const index = languages.findIndex((row) => row.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "指定された言語は見つかりません．" });
  if (!checkLanguage(body)) return res.status(400).json({ message: "入力内容が正しくありません．" });
  languages[index] = { id: languages[index].id, ...readLanguage(body) };
  res.json({ message: "変更しました．" });
});

// 削除
app.delete("/language/:id", (req, res) => {
  const index = languages.findIndex((row) => row.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "指定された言語は見つかりません．" });
  languages.splice(index, 1);
  res.json({ message: "削除しました．" });
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));
