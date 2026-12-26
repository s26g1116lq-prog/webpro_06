# 開発者向け仕様書：小田急線の駅（odakyu）

## 1. 概要

小田急線の駅のデータを一覧表示し，詳細表示・追加・変更・削除を行うシステムである．
処理は `app.js` の「小田急線の駅（odakyu）」の部分に，画面は次のファイルに書いてある．

| ファイル | 役割 |
|---|---|
| views/odakyu.ejs | 一覧 |
| views/odakyu_detail.ejs | 詳細 |
| views/odakyu_edit.ejs | 編集フォーム |
| views/odakyu_delete.ejs | 削除の確認 |
| views/error.ejs | エラー表示（3システム共通） |
| public/odakyu_new.html | 新規登録フォーム（内容が変化しないので静的ファイル） |
| public/rest.js | PUT と DELETE の送信（3システム共通） |

## 2. データ構造

データは変数 `stations`（オブジェクトの配列）に記録する．サーバを停止すると初期データに戻る．

| 項目名 | 内容 | 型 | 必須 | 例 |
|---|---|---|---|---|
| id | 通し番号（自動で付く） | 数値 | - | 1 |
| code | 駅番号 | 文字列 | 必須 | OH01 |
| name | 駅名 | 文字列 | 必須 | 新宿 |
| kana | 読み方 | 文字列 | 必須 | しんじゅく |
| change | 乗り換え路線 | 文字列 | 任意 | JR各線，京王線，東京メトロ丸ノ内線，都営地下鉄 |
| rapid | 快速急行 | 文字列 | 必須 | 停車 |

- `id` は変数 `nextOdakyuId` から付ける．配列の長さから計算すると，削除した後に同じ番号が付くことがあるためである．
- フォームから届く値はすべて文字列である．このシステムの項目はそのまま文字列として記録する．
- 初期データは小田原線の全駅ではなく，7駅だけを抜粋した．駅番号，読み方，快速急行の停車駅は路線図サイト（https://rosen-zu.net/odakyu/odakyu-top/odakyu-rosenzu/ ）を参考にした．

## 3. ページ遷移

```mermaid
stateDiagram-v2
    state "一覧 /odakyu" as list
    state "詳細 /odakyu/:id" as detail
    state "新規登録 /public/odakyu_new.html" as create
    state "編集 /odakyu/edit/:id" as edit
    state "削除の確認 /odakyu/delete/:id" as confirm
    state "追加処理 POST /odakyu" as post
    state "変更処理 PUT /odakyu/:id" as put
    state "削除処理 DELETE /odakyu/:id" as del
    [*] --> list
    list --> detail: 駅名をクリック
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
| 一覧 | GET | /odakyu | 一覧 |
| 詳細 | GET | /odakyu/:id | 詳細 |
| 新規登録フォーム | GET | /odakyu/create | /public/odakyu_new.html に移動 |
| 追加 | POST | /odakyu | 一覧に移動 |
| 編集フォーム | GET | /odakyu/edit/:id | 編集フォーム |
| 変更 | PUT | /odakyu/:id | 変更した駅の詳細に移動 |
| 削除の確認 | GET | /odakyu/delete/:id | 削除の確認 |
| 削除 | DELETE | /odakyu/:id | 一覧に移動 |

## 5. リソースごとの機能の詳細

### 一覧（GET /odakyu）
`stations` をテンプレートに渡し，ID，駅番号，駅名を表で表示する．駅名が詳細へのリンクになっている．

### 詳細（GET /odakyu/:id）
`:id` と `id` が一致するデータを共通の関数 `searchIndex` で探し，全項目を表示する．`searchIndex` は `for` 文で配列を先頭から順に調べ，何番目にあるかを返す（ない場合は -1）．見つからない場合は404のエラーページを表示する．

### 新規登録フォーム（GET /odakyu/create）
静的ファイルの `/public/odakyu_new.html` に移動させる．`/odakyu/:id` より後に書くと `create` がIDとして扱われるため，必ず前に書く．

### 追加（POST /odakyu）
リクエストボディの項目を `checkOdakyu` で調べ，正しければ `id` を付けて配列の最後に追加する．正しくない場合は400のエラーページを表示する．追加後は303で一覧に移動させ，再読み込みによる二重登録を防ぐ．

### 編集フォーム（GET /odakyu/edit/:id）
現在の値を入力欄に入れた状態で表示する．データがない場合は404とする．

### 変更（PUT /odakyu/:id）
`rest.js` が `fetch` で送信する．項目を調べた後，`id` 以外の全項目を置き換える．成功すると200，データがない場合は404，入力が正しくない場合は400と，メッセージを入れたJSONを返す．失敗した場合，画面は移動せずメッセージを表示する．

### 削除の確認（GET /odakyu/delete/:id）
間違えて削除しないように，対象の名前を表示して確認する．このページを開いただけでは削除されない．

### 削除（DELETE /odakyu/:id）
`rest.js` が `fetch` で送信する．`splice` で配列から1件取り除き，200とJSONを返す．データがない場合は404とする．

## 6. 入力の確認

- 空欄でもよい項目は `change` だけで，それ以外は必須である．
- ブラウザ側（`required` など）だけでなく，サーバ側でも確認する．curl などを使うとフォームを通らずに送信できるためである．
