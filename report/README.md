# Webプログラミング 期末レポート

- 学生番号：26G1116
- 氏名：三井愛
- 提出日：12月27日
- ソースコード：https://github.com/s26g1116lq-prog/webpro_06/tree/main/report

## 1. 開発したシステム

一覧表示をベースとしたWebアプリケーションを3つ開発した．3つとも1つのサーバ（`app.js`）で動作する．

| システム | リソース名 | 内容 |
|---|---|---|
| 小田急線の駅 | /odakyu | 駅番号，読み方，乗り換え路線など |
| 太陽系の惑星 | /planet | 分類，直径，太陽からの距離など |
| プログラミング言語 | /language | 登場年，設計者，用途など |

## 2. 仕様書

| 読む人 | 仕様書 |
|---|---|
| 利用者 | [docs/user.md](docs/user.md)（代表として小田急線の駅） |
| 管理者 | [docs/admin.md](docs/admin.md) |
| 開発者 | [小田急線の駅](docs/dev_odakyu.md)，[太陽系の惑星](docs/dev_planet.md)，[プログラミング言語](docs/dev_language.md) |

## 3. 操作の統一

3つのシステムは，リソース名とページ遷移を次のように統一した．`xxx` には `odakyu`，`planet`，`language` が入る．

| 機能 | メソッド | リソース名 |
|---|---|---|
| 一覧 | GET | /xxx |
| 詳細 | GET | /xxx/:id |
| 追加 | POST | /xxx |
| 変更 | PUT | /xxx/:id |
| 削除 | DELETE | /xxx/:id |

このほかに，画面を表示するための `/xxx/create`，`/xxx/edit/:id`，`/xxx/delete/:id`（いずれもGET）がある．

HTMLのフォームはGETとPOSTしか送信できない．そのため，変更と削除は第12回の授業で扱った `fetch` を使い，ブラウザ側のJavaScript（`public/rest.js`）から送信する．

## 4. 授業で説明していない技術

| 技術 | 概要 | 採用理由 |
|---|---|---|
| FormData，URLSearchParams | フォームの入力内容をまとめて取り出し，URLエンコード形式に変換するブラウザの機能 | 項目数が違う3つのシステムで，同じ `rest.js` を使えるようにするため |
| data属性（`data-url` など） | HTMLの要素に独自の値を持たせ，JavaScriptから読む仕組み | 送信先のURLをHTML側に書き，`rest.js` を共通にするため |
| app.put，app.delete | PUTやDELETEの要求を受け取って処理する，Expressの機能 | 変更と削除を，REST APIの形に合わせたメソッドで実装するため |
| preventDefault | ブラウザが普段行う動作（フォームの送信など）を止めるJavaScriptの機能 | 通常のフォーム送信を止め，代わりに `fetch` でPUTを送信するため |
| location.href | 表示するページのURLをJavaScriptから変更する仕組み | 変更や削除に成功した後，詳細や一覧に移動するため |

