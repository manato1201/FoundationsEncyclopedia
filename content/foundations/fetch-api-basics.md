---
name: Fetch APIの基礎
category: IT知識
subcategory: Webの基礎
summary: fetchはHTTPリクエストを送り、応答を表すResponseをPromiseで返す。HTTPエラーでは例外にならない点が要点。
operationSteps:
  - label: fetchでリクエストを送る
    note: 応答が届くまでの間、Promiseは未確定のまま待つ
  - label: Responseを受け取りokを確認する
    note: 404や500でもPromiseは成功するので、res.okで判定する
  - label: 本文をjson()で解析する
    note: 本文の読み取りも非同期で、もう一段awaitが要る
  - label: 結果を使う・失敗を処理する
    note: 通信そのものの失敗はcatch側に来る
visual:
  kind: trace
  question: "fetchのawaitは、どこで何を待っている?"
  language: javascript
  code: |
    async function load() {
      const res = await fetch("/api/items");
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      console.log(data.length);
    }
    load();
  vars:
    - { id: res, label: "res" }
    - { id: data, label: "data" }
  panes: [vars, output]
  steps:
    - short: "送信"
      line: 2
      verdict: "fetchはすぐPromiseを返し、awaitで応答の到着を待つ"
    - short: "ok確認"
      line: 3
      set: { res: "Response (status 200)" }
      verdict: "△ この例では200で進むが、404や500でもここまで来る。res.okの確認が必須"
    - short: "本文解析"
      line: 4
      set: { data: "[...] (3件)" }
      verdict: "本文の読み取りとJSON解析も非同期。awaitがもう一段要る"
    - short: "結果を使う"
      line: 5
      output: "3"
      verdict: "○ 解析済みのデータを使える。通信失敗はcatchへ飛ぶ"
  summary: "awaitは2回(応答の到着と本文の解析)。HTTPエラーは例外にならないのでres.okで判定する。"
tips:
  - res.okを確認せずにjson()を読むと、エラーページのHTMLで解析エラーになり原因が分かりにくい
  - 長い待ちにはAbortControllerで打ち切りを用意し、画面遷移後に結果を使わないようにする
  - POSTではmethodとheadersのContent-Type、bodyのJSON.stringifyを3点セットで書く
---

## 概要

Fetch APIは、JavaScriptからHTTPリクエストを送る標準の仕組み。`fetch(url)`は応答を表す`Response`オブジェクトをPromiseで返し、`async/await`と組み合わせて書くのが一般的。

## 仕組み

- 1段目のawait: 応答のヘッダーが届くまで待つ。`res.status`や`res.ok`(200〜299でtrue)が読める
- 2段目のawait: `res.json()`や`res.text()`で本文を読み取って解析する。本文はストリームで届くため非同期
- 例外になるのは通信そのものの失敗(接続できない、DNSが引けない等)や、AbortControllerによる打ち切り。404や500は正常な応答として返る
- 送信内容は第2引数のオブジェクトで指定する: `method`、`headers`、`body`など

## つまずきやすい点

- 「fetchが成功した=データが取れた」ではない。`res.ok`を確認しないと、404のエラーページをデータとして処理してしまう
- 本文は一度しか読めない。`res.json()`の後に`res.text()`を呼ぶとエラーになる
- 既定ではCookieが送られない場合があるため、認証が要るAPIでは`credentials`の指定を確認する
- タイムアウトの既定値はない。応答が返らないと待ち続けるので、必要ならAbortControllerで打ち切る

## 実装例(コード)

```javascript
async function load() {
  const res = await fetch("/api/items");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  console.log(data.length);
}

load().catch((err) => console.error("取得に失敗", err));

// POSTの例
async function post() {
  await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "りんご" }),
  });
}
```
