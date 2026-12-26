# 開発者向け仕様書：プログラミング言語（language）

## 1. 概要

プログラミング言語のデータを一覧表示し，詳細表示・追加・変更・削除を行うシステムである．
処理は `app.js` の「プログラミング言語（language）」の部分に，画面は次のファイルに書いてある．

| ファイル | 役割 |
|---|---|
| views/language.ejs | 一覧 |
| views/language_detail.ejs | 詳細 |
| views/language_edit.ejs | 編集フォーム |
| views/language_delete.ejs | 削除の確認 |
| views/error.ejs | エラー表示（3システム共通） |
| public/language_new.html | 新規登録フォーム（内容が変化しないので静的ファイル） |
| public/rest.js | PUT と DELETE の送信（3システム共通） |

## 2. データ構造

データは変数 `languages`（オブジェクトの配列）に記録する．サーバを停止すると初期データに戻る．

| 項目名 | 内容 | 型 | 必須 | 例 |
|---|---|---|---|---|
| id | 通し番号（自動で付く） | 数値 | - | 1 |
| name | 言語名 | 文字列 | 必須 | C |
| year | 登場年 | 数値 | 必須 | 1972 |
| designer | 設計者 | 文字列 | 必須 | Dennis Ritchie |
| typing | 型付け | 文字列 | 必須 | 静的 |
| usage | 主な用途 | 文字列 | 必須 | OS，組込み機器 |

- `id` は変数 `nextLanguageId` から付ける．配列の長さから計算すると，削除した後に同じ番号が付くことがあるためである．
- フォームから届く値はすべて文字列である．`year` は `Number()` で数値に変換して記録する．
- 登場年は最初に公開された年を基本とする．C は開発時期に幅があるため，一般的に使われる1972年とした．

## 3. ページ遷移

```mermaid
stateDiagram-v2
    state "一覧 /language" as list
    state "詳細 /language/:id" as detail
    state "新規登録 /public/language_new.html" as create
    state "編集 /language/edit/:id" as edit
    state "削除の確認 /language/delete/:id" as confirm
    state "追加処理 POST /language" as post
    state "変更処理 PUT /language/:id" as put
    state "削除処理 DELETE /language/:id" as del
    [*] --> list
    list --> detail: 言語名をクリック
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
| 一覧 | GET | /language | 一覧 |
| 詳細 | GET | /language/:id | 詳細 |
| 新規登録フォーム | GET | /language/create | /public/language_new.html に移動 |
| 追加 | POST | /language | 一覧に移動 |
| 編集フォーム | GET | /language/edit/:id | 編集フォーム |
| 変更 | PUT | /language/:id | 変更した言語の詳細に移動 |
| 削除の確認 | GET | /language/delete/:id | 削除の確認 |
| 削除 | DELETE | /language/:id | 一覧に移動 |

## 5. リソースごとの機能の詳細

### 一覧（GET /language）
`languages` をテンプレートに渡し，ID，言語名，登場年を表で表示する．言語名が詳細へのリンクになっている．

### 詳細（GET /language/:id）
`:id` と `id` が一致するデータを共通の関数 `searchIndex` で探し，全項目を表示する．`searchIndex` は `for` 文で配列を先頭から順に調べ，何番目にあるかを返す（ない場合は -1）．見つからない場合は404のエラーページを表示する．

### 新規登録フォーム（GET /language/create）
静的ファイルの `/public/language_new.html` に移動させる．`/language/:id` より後に書くと `create` がIDとして扱われるため，必ず前に書く．

### 追加（POST /language）
リクエストボディの項目を `checkLanguage` で調べ，正しければ `id` を付けて配列の最後に追加する．正しくない場合は400のエラーページを表示する．追加後は303で一覧に移動させ，再読み込みによる二重登録を防ぐ．

### 編集フォーム（GET /language/edit/:id）
現在の値を入力欄に入れた状態で表示する．データがない場合は404とする．

### 変更（PUT /language/:id）
`rest.js` が `fetch` で送信する．項目を調べた後，`id` 以外の全項目を置き換える．成功すると200，データがない場合は404，入力が正しくない場合は400と，メッセージを入れたJSONを返す．失敗した場合，画面は移動せずメッセージを表示する．

### 削除の確認（GET /language/delete/:id）
間違えて削除しないように，対象の名前を表示して確認する．このページを開いただけでは削除されない．

### 削除（DELETE /language/:id）
`rest.js` が `fetch` で送信する．`splice` で配列から1件取り除き，200とJSONを返す．データがない場合は404とする．

## 6. 入力の確認

- 全項目が必須である．
- `year` は0以上の数値でなければならない．
- ブラウザ側（`required` など）だけでなく，サーバ側でも確認する．curl などを使うとフォームを通らずに送信できるためである．
