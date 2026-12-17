---
name: フォーム検証の基礎
category: Framework
subcategory: Web(Next.js等)
summary: 入力の検証をブラウザ側の即時フィードバックとサーバー側の最終判定に分け、エラーを項目ごとに分かりやすく伝える方法。
operationSteps:
- label: 入力を受け取る
  note: 必須・形式・長さなどの規則を項目ごとに決める
- label: ブラウザで即時に知らせる
  note: 送信前に、直すべき項目と理由を表示する
- label: サーバーへ送る
  note: 検証を通った入力だけを送信する
- label: サーバーでも検証する
  note: ブラウザを迂回されても、最終判定はサーバーで行う
- label: エラーを項目に戻す
  note: サーバーのエラーも、該当項目のそばに表示する
visual:
  kind: sequence
  question: 入力の誤りは、どこで・どう伝える?
  legend:
  - key: client
    label: ブラウザ側
    tone: blue
  - key: server
    label: サーバー側
    tone: amber
  actors:
  - id: user
    label: 利用者
  - id: browser
    label: ブラウザ
  - id: server
    label: サーバー
  messages:
  - id: m1
    from: user
    to: browser
    label: 入力して送信を押す
  - id: m2
    from: browser
    to: user
    label: 「メール形式が不正」と表示
    key: client
  - id: m3
    from: browser
    to: server
    label: 修正後の入力を送信
    key: client
  - id: m4
    from: server
    to: server
    label: 規則に照らして最終判定
    key: server
  - id: m5
    from: server
    to: browser
    label: 結果(成功/項目ごとのエラー)
    key: server
  steps:
  - send:
    - m1
    short: 入力を受け取る
    verdict: ○ 規則は項目ごとに決めておく
  - send:
    - m2
    short: 即時に知らせる
    verdict: ○ 送信前に直し方を伝える
  - send:
    - m3
    short: サーバーへ送る
    verdict: ○ 通った入力だけを送る
  - send:
    - m4
    short: サーバーでも検証
    verdict: ○ 最終判定は必ずサーバーで行う
  - send:
    - m5
    short: 項目に戻す
    verdict: ○ エラーは該当項目のそばに出す
tips:
- 検証はブラウザで即時に、サーバーで最終的に、の二段構えにする
- エラーメッセージは項目のそばに、直し方が分かる文で出す
- 入力途中の表示と送信時の判定で、規則がずれないようにする
---

## 概要

フォームの検証は、ブラウザ側で即時に知らせる部分と、サーバー側で最終判定する部分に分かれる。ブラウザ側だけでは迂回できるため、サーバー側の検証は省略できない。

## 仕組み

- 必須・形式・長さ・範囲などの規則を項目ごとに決める
- ブラウザ側では、送信前に誤りと直し方を表示して往復を減らす
- サーバー側では共通の規則を再検証し、重複チェックなどサーバーでしか判定できない規則もここで見る。不正な入力を保存しない
- エラーは項目ごとに返し、該当する入力欄のそばに表示する
- エラー表示は、色だけでなく文でも伝え、入力欄と関連付ける(支援技術への配慮)

## 具体例(コード)

```js
function validateEmail(value) {
  if (value.trim() === "") return "メールアドレスを入力してください";
  const parts = value.trim().split("@");
  if (parts.length !== 2 || parts.some((p) => p === "" || /\s/.test(p)))
    return "メールアドレスの形式が正しくありません";
  return null; // 問題なし
}

// 送信時: const error = validateEmail(email);
// if (error) { setEmailError(error); return; }
```

形式チェックは簡易なものにとどめ、実際に届くかどうかは確認メールのような別の手段で確かめるのが現実的である。規則はブラウザとサーバーで共有できる形にしておくと、ずれを防げる。

## よくある誤解

- 「ブラウザで検証すればサーバーは不要」— ブラウザを介さない送信が可能であり、最終判定はサーバーが担う
- 「厳しい形式チェックほど安全」— 正しい入力を弾く誤判定が増える。目的に合った緩さにする
- 「エラーは画面上部にまとめて出せばよい」— どの項目を直すか分かりにくい。項目のそばに出す

## まとめ

検証は二段構えにし、エラーは項目ごとに直し方とともに伝える。共通の規則は共有して判定のずれを防ぎ、サーバー固有の判定はサーバーに置くことが要点である。
