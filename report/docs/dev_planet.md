# 開発者向け仕様書：太陽系の惑星（planet）

## 1. 概要

太陽系の惑星のデータを一覧表示し，詳細表示・追加・変更・削除を行うシステムである．
処理は `app.js` の「太陽系の惑星（planet）」の部分に，画面は次のファイルに書いてある．

| ファイル | 役割 |
|---|---|
| views/planet.ejs | 一覧 |
| views/planet_detail.ejs | 詳細 |
| views/planet_edit.ejs | 編集フォーム |
| views/planet_delete.ejs | 削除の確認 |
| views/error.ejs | エラー表示（3システム共通） |
| public/planet_new.html | 新規登録フォーム（内容が変化しないので静的ファイル） |
| public/rest.js | PUT と DELETE の送信（3システム共通） |

## 2. データ構造

データは変数 `planets`（オブジェクトの配列）に記録する．サーバを停止すると初期データに戻る．

| 項目名 | 内容 | 型 | 必須 | 例 |
|---|---|---|---|---|
| id | 通し番号（自動で付く） | 数値 | - | 1 |
| name | 惑星名 | 文字列 | 必須 | 水星 |
| type | 分類 | 文字列 | 必須 | 岩石惑星 |
| diameter | 直径（km） | 数値 | 必須 | 4879 |
| distance | 太陽からの距離（百万km） | 数値 | 必須 | 57.9 |
| period | 公転周期（日） | 数値 | 必須 | 88.0 |

- `id` は変数 `nextPlanetId` から付ける．配列の長さから計算すると，削除した後に同じ番号が付くことがあるためである．
- フォームから届く値はすべて文字列である．`diameter`，`distance`，`period` は `Number()` で数値に変換して記録する．
- 直径，太陽からの距離，公転周期は NASA の Planetary Fact Sheet（https://nssdc.gsfc.nasa.gov/planetary/factsheet/ ）の値を使用した．

## 3. ページ遷移

```mermaid
stateDiagram-v2
    state "一覧 /planet" as list
    state "詳細 /planet/:id" as detail
    state "新規登録 /public/planet_new.html" as create
    state "編集 /planet/edit/:id" as edit
    state "削除の確認 /planet/delete/:id" as confirm
    state "追加処理 POST /planet" as post
    state "変更処理 PUT /planet/:id" as put
    state "削除処理 DELETE /planet/:id" as del
    [*] --> list
    list --> detail: 惑星名をクリック
    list --> create: 追加
    create --> post: 登録する
    post --> list
    detail --> edit: 編集
    edit --> put: 変更する
    put --> detail
    detail --> confirm: 削除
    confirm --> del: 削除する
    del --> list
```

「戻る」リンクと上部のメニューは，図が見づらくなるので省略した．

## 4. HTTPメソッドとリソース名

| 機能 | メソッド | リソース名 | 処理後の表示 |
|---|---|---|---|
| 一覧 | GET | /planet | 一覧 |
| 詳細 | GET | /planet/:id | 詳細 |
| 新規登録フォーム | GET | /planet/create | /public/planet_new.html に移動 |
| 追加 | POST | /planet | 一覧に移動 |
| 編集フォーム | GET | /planet/edit/:id | 編集フォーム |
| 変更 | PUT | /planet/:id | 変更した惑星の詳細に移動 |
| 削除の確認 | GET | /planet/delete/:id | 削除の確認 |
| 削除 | DELETE | /planet/:id | 一覧に移動 |

## 5. リソースごとの機能の詳細

### 一覧（GET /planet）
`planets` をテンプレートに渡し，ID，惑星名，分類を表で表示する．惑星名が詳細へのリンクになっている．

### 詳細（GET /planet/:id）
`:id` と `id` が一致するデータを共通の関数 `searchIndex` で探し，全項目を表示する．`searchIndex` は `for` 文で配列を先頭から順に調べ，何番目にあるかを返す（ない場合は -1）．見つからない場合は404のエラーページを表示する．

### 新規登録フォーム（GET /planet/create）
静的ファイルの `/public/planet_new.html` に移動させる．`/planet/:id` より後に書くと `create` がIDとして扱われるため，必ず前に書く．

### 追加（POST /planet）
リクエストボディの項目を `checkPlanet` で調べ，正しければ `id` を付けて配列の最後に追加する．正しくない場合は400のエラーページを表示する．追加後は303で一覧に移動させ，再読み込みによる二重登録を防ぐ．

### 編集フォーム（GET /planet/edit/:id）
現在の値を入力欄に入れた状態で表示する．データがない場合は404とする．

### 変更（PUT /planet/:id）
`rest.js` が `fetch` で送信する．項目を調べた後，`id` 以外の全項目を置き換える．成功すると200，データがない場合は404，入力が正しくない場合は400と，メッセージを入れたJSONを返す．失敗した場合，画面は移動せずメッセージを表示する．

### 削除の確認（GET /planet/delete/:id）
間違えて削除しないように，対象の名前を表示して確認する．このページを開いただけでは削除されない．

### 削除（DELETE /planet/:id）
`rest.js` が `fetch` で送信する．`splice` で配列から1件取り除き，200とJSONを返す．データがない場合は404とする．

## 6. 入力の確認

- 全項目が必須である．
- `diameter`，`distance`，`period` は0以上の数値でなければならない．
- ブラウザ側（`required` など）だけでなく，サーバ側でも確認する．curl などを使うとフォームを通らずに送信できるためである．
