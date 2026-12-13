---
name: 同一オリジンポリシーの基礎
category: IT知識
subcategory: Webの基礎
summary: スキーム・ホスト・ポートが一致する範囲を同一オリジンとし、ブラウザが越境アクセスを制限する安全策。
operationSteps:
  - label: オリジンを特定する
    note: スキーム+ホスト+ポートの組で決まる
  - label: 同一かどうかを判定する
    note: 3要素のどれか1つでも違えば別オリジン
  - label: 別オリジンへの読み取りを止める
    note: fetch等の応答はJavaScriptから読めなくなる
  - label: 許可する場合はCORSで明示する
    note: サーバーが許可ヘッダーを返した範囲だけ読める
visual:
  kind: grid
  question: "どの組み合わせが同一オリジンで、読み取れる?"
  legend:
    - { key: "same", label: "同一オリジン", tone: "green", mark: "○" }
    - { key: "diff", label: "別オリジン", tone: "pink", mark: "×" }
    - { key: "cors", label: "別オリジン+CORS許可", tone: "amber", mark: "△" }
  rows: ["https://example.com", "http://example.com", "https://api.example.com"]
  cols: ["example.com/a", "example.com:8443", "other.com"]
  rowLabel: "ページのオリジン"
  colLabel: "読み取り先(https)"
  steps:
    - short: "オリジン特定"
      cells: { "0,0": "same" }
      values: { "0,0": "○" }
      focus: ["0,0"]
      verdict: "オリジンはスキーム+ホスト+ポート。パスが違っても同一オリジン"
    - short: "判定"
      cells: { "1,0": "diff", "2,0": "diff", "0,1": "diff" }
      values: { "1,0": "×", "2,0": "×", "0,1": "×" }
      verdict: "httpとhttps、サブドメイン、ポート違いはすべて別オリジン"
    - short: "読み取り制限"
      cells: { "0,2": "diff", "1,1": "diff", "1,2": "diff", "2,1": "diff", "2,2": "diff" }
      values: { "0,2": "×", "1,1": "×", "1,2": "×", "2,1": "×", "2,2": "×" }
      verdict: "別オリジンの応答はJavaScriptから読めない(送信自体は届く場合がある)"
    - short: "CORSで許可"
      cells: { "2,0": "cors" }
      values: { "2,0": "△" }
      focus: ["2,0"]
      verdict: "○ サーバーがCORS許可ヘッダーを返せば、その範囲だけ読み取れる"
  summary: "スキーム・ホスト・ポートの3点一致が同一オリジン。越境の読み取りはCORS許可が要る。"
tips:
  - 開発中にAPIだけ別ポートで動かすと別オリジンになるため、CORS設定かプロキシを用意する
  - 画像・スクリプトの埋め込みは別オリジンでも可能だが、Canvas等で中身を読むにはCORS許可が要る場合がある
  - エラー文のCORSはブラウザ側の制限なので、サーバーログには成功として残ることがある
---

## 概要

同一オリジンポリシーは、ブラウザの基本的な安全策。あるサイトのJavaScriptが、別のサイトのデータを勝手に読み取れないようにする。銀行サイトにログインしたまま悪意あるページを開いても、そのページから銀行の応答を読めないのはこの仕組みによる。

## 仕組み

- オリジン = スキーム + ホスト + ポートの組。`https://example.com:443`のように決まる
- パスやクエリが違っても、3要素が同じなら同一オリジン
- 別オリジンへのfetchやXMLHttpRequestは、応答をJavaScriptから読み取れない。リクエスト自体がサーバーへ届く場合もある
- サーバーがCORS(Cross-Origin Resource Sharing)の許可ヘッダーを返すと、許可されたオリジンからは読み取れるようになる

## つまずきやすい点

- サブドメイン違い(`api.example.com`と`example.com`)やポート違いは別オリジン。開発環境でよく踏む
- 画像・スクリプト・CSSの読み込みと実行は別オリジンでも可能。制限の中心は「中身を読むこと」
- CORSエラーが出てもサーバーにはリクエストが届いていることがある。「届いていない」と早合点しない
- フォーム送信のような単純な送信は別オリジンへも送れるため、CSRF対策は別途必要

## 実装例(コード)

```javascript
// 現在のページのオリジン
console.log(location.origin); // 例: "https://example.com"

// 2つのURLが同一オリジンか判定する
function isSameOrigin(a, b) {
  return new URL(a).origin === new URL(b).origin;
}
console.log(isSameOrigin("https://example.com/a", "https://example.com/b")); // true
console.log(isSameOrigin("https://example.com", "https://api.example.com")); // false
```
