---
name: "Route Handlersの基礎(Next.js)"
category: "Framework"
subcategory: "Web(Next.js等)"
summary: "app配下のroute.tsでHTTPリクエストを受け、Responseを返す仕組み。同じプロジェクト内にAPIエンドポイントを持てる。"
operationSteps:
  - label: "route.tsを置く"
    note: "フォルダの場所がURLのパスになる"
  - label: "メソッド名の関数を書く"
    note: "GET・POSTなどを名前で表す"
  - label: "リクエストを読む"
    note: "クエリや本文を取り出す"
  - label: "処理してResponseを返す"
    note: "状態コードと本文を決める"
  - label: "クライアントから呼ぶ"
    note: "fetchでJSONを受け取る"
visual:
  kind: sequence
  question: "ブラウザのfetchは、route.tsでどう処理される?"
  legend:
    - { key: req, label: "リクエスト", tone: blue, mark: "→" }
    - { key: res, label: "レスポンス", tone: green, mark: "←" }
  actors:
    - { id: browser, label: "ブラウザ" }
    - { id: handler, label: "route.ts", note: "GET/POST関数" }
    - { id: db, label: "DB" }
  messages:
    - { id: get, from: browser, to: handler, label: "GET /api/items", key: req }
    - { id: query, from: handler, to: db, label: "一覧を取得" }
    - { id: rows, from: db, to: handler, label: "行データ" }
    - { id: json, from: handler, to: browser, label: "200 JSON", key: res }
    - { id: post, from: browser, to: handler, label: "POST /api/items", key: req }
    - { id: created, from: handler, to: browser, label: "201 作成結果", key: res }
  steps:
    - short: "置く"
      send: [get]
      verdict: "app/api/items/route.tsが/api/itemsの受け口になり、GETが届く"
    - short: "関数"
      send: [query]
      verdict: "GETという名前の関数が、GETリクエストを受け取る"
    - short: "読む"
      send: [rows]
      verdict: "クエリや本文を読み、DBから必要なデータを取得する"
    - short: "返す"
      send: [json]
      verdict: "○ Response.jsonで状態コードと本文を返す"
    - short: "呼ぶ"
      send: [post, created]
      verdict: "POSTも同じファイルのPOST関数で受け、201で結果を返す"
  summary: "フォルダがURL、関数名がメソッド。route.tsがAPIの受け口になる。"
tips:
  - "入力の検証を最初に行い、不正なら400で返すと処理の本流が読みやすくなる"
  - "エラー時に内部の例外文をそのまま返さず、利用者向けの文言に置き換える"
  - "画面用のデータ取得はServer Componentで済む場合も多く、API化の要否を分ける"
---

## 概要

Route Handlersは、Next.js App Routerで `route.ts` ファイルにHTTPメソッド名の関数を書くことで、APIエンドポイントを作る仕組み。フォルダの場所がURLのパスになり、関数名が受け付けるメソッドを表す。外部サービスからのWebhook受け口や、クライアントから呼ぶAPIに使う。

## 仕組み

```ts
// app/api/items/route.ts
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const items = await searchItems(q);
  return Response.json({ items });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "invalid JSON" }, { status: 400 });
  }
  if (
    typeof body !== "object" || body === null ||
    !("name" in body) || typeof body.name !== "string" || body.name === ""
  ) {
    return Response.json({ error: "name is required" }, { status: 400 });
  }
  const created = await createItem(body.name);
  return Response.json(created, { status: 201 });
}
```

- `GET`・`POST`・`PUT`・`DELETE` など、メソッド名の関数を export する
- 引数の `Request` からクエリ、ヘッダー、本文を読む
- 戻り値は `Response`。`Response.json` でJSONと状態コードを返す
- 同じフォルダに `page.tsx` と `route.ts` は同居できない。画面とAPIはフォルダを分ける

## つまずきやすい点

- 入力検証を省くと、不正な本文で例外が起きて500になる。最初に検証して400を返す
- 認証が必要なAPIでは、ハンドラ側でも利用者の確認を行う。画面側で隠すだけでは守れない
- 自分の画面のためだけのデータ取得は、Server Componentで直接取得する方が単純な場合が多い。API化は外部から呼ぶ必要があるときに選ぶ

## 実装例(コード)

```ts
// クライアント側からの呼び出し
const res = await fetch("/api/items?q=pen");
const data = await res.json();
```
