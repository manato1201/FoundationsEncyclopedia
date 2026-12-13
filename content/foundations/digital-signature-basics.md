---
name: 電子署名の基礎
category: IT知識
subcategory: セキュリティ
summary: 秘密鍵で署名し公開鍵で検証することで、改ざんの有無と、秘密鍵の持ち主による署名であることを確かめる。
operationSteps:
  - label: 鍵ペアを用意する
    note: 秘密鍵は本人だけ、公開鍵は誰に渡してもよい
  - label: 文書のハッシュに署名する
    note: 秘密鍵で署名値を作り、文書と一緒に送る
  - label: 公開鍵で検証する
    note: 署名が文書と一致すれば、改ざんなしと秘密鍵の持ち主の署名だと分かる
  - label: 改ざんされると検証に失敗する
    note: 1文字でも変わればハッシュが変わり不一致になる
visual:
  kind: nodes
  question: "署名は、改ざん検出と署名者の確認をどう両立する?"
  legend:
    - { key: ok, label: "検証OK", tone: green, mark: "○" }
    - { key: ng, label: "検証NG", tone: pink, mark: "×" }
  nodes:
    - { id: doc, label: "文書", col: 0, row: 0, tone: blue, outputs: ["本文"] }
    - { id: secret, label: "秘密鍵", col: 0, row: 1, tone: pink, tag: "本人だけ", outputs: ["鍵"] }
    - { id: public, label: "公開鍵", col: 0, row: 2, tone: cyan, tag: "配ってよい", outputs: ["鍵"] }
    - { id: hash, label: "ハッシュ", col: 1, row: 0, tone: amber, inputs: ["本文"], outputs: ["値"] }
    - { id: sign, label: "署名する", col: 2, row: 0, tone: violet, inputs: ["ハッシュ", "秘密鍵"], outputs: ["署名値"] }
    - { id: verify, label: "検証する", col: 3, row: 1, tone: green, inputs: ["文書", "署名", "公開鍵"], outputs: ["結果"] }
  edges:
    - { id: e1, from: "doc.本文", to: "hash.本文" }
    - { id: e2, from: "hash.値", to: "sign.ハッシュ" }
    - { id: e3, from: "secret.鍵", to: "sign.秘密鍵" }
    - { id: e4, from: "doc.本文", to: "verify.文書" }
    - { id: e5, from: "sign.署名値", to: "verify.署名" }
    - { id: e6, from: "public.鍵", to: "verify.公開鍵" }
  steps:
    - { short: "鍵ペア", show: [secret, public], focus: [secret, public], values: { "secret.鍵": "秘", "public.鍵": "公" }, verdict: "秘密鍵は本人だけが持ち、公開鍵は事前に配っておく" }
    - { short: "署名", show: [doc, hash, sign], connect: [e1, e2, e3], flow: [e1, e2, e3], focus: [sign], values: { "hash.値": "h", "sign.署名値": "署名" }, verdict: "文書のハッシュhに秘密鍵で署名し、文書と一緒に送る" }
    - { short: "検証", show: [verify], connect: [e4, e5, e6], flow: [e4, e5, e6], focus: [verify], state: { verify: ok }, values: { "verify.結果": "○ 一致" }, verdict: "公開鍵で検証できれば、改ざんなし+持ち主の署名と分かる" }
    - { short: "改ざん検出", flow: [e4, e6], focus: [doc, verify], state: { verify: ng, doc: ng }, values: { "doc.本文": "改ざん", "hash.値": "h' ≠ h", "verify.結果": "× 不一致" }, verdict: "× 1文字変わればハッシュが変わり、検証に失敗する" }
  summary: "秘密鍵で署名、公開鍵で検証。本人性は公開鍵の信頼が前提。"
tips:
  - 署名は暗号化ではないので、文書の中身は誰でも読める。秘匿が要れば別途暗号化する
  - 公開鍵が本人のものだとどう確かめるかが要点で、証明書はその信頼の仕組み
  - 秘密鍵が漏れると本人になりすませるため、保管と失効の手順を先に決めておく
---

## 概要

電子署名は、文書が改ざんされていないことと、署名者が本人(秘密鍵の持ち主)であることを確かめる仕組み。ソフトウェアの配布、証明書、契約文書などで広く使われる。暗号化とは目的が違い、文書の中身を隠すものではない。

## 仕組み

- 署名者は秘密鍵と公開鍵のペアを持ち、公開鍵を事前に配る
- 署名時は文書全体ではなく、そのハッシュ値に対して秘密鍵で署名値を作る
- 受信者は文書のハッシュを自分で計算し、公開鍵で署名と照合する。一致すれば改ざんなし
- 文書を1文字でも書き換えるとハッシュが変わり、検証に失敗する。秘密鍵なしに新しい署名は作れない

## つまずきやすい点

- 署名が正しくても、公開鍵が本人のものだと保証されなければ意味がない。証明書や鍵の配布経路の信頼が前提
- 署名は「その鍵で署名された」ことの証明で、鍵を盗まれた場合のなりすましは防げない
- ハッシュ関数が弱いと、同じハッシュになる別文書を作られて署名を使い回される。標準の方式を使う
- 署名した時刻の証明には、別途タイムスタンプの仕組みが必要になる

## 実装例(コード)

Node.js標準のcryptoでEd25519署名を検証する例:

```javascript
const crypto = require("crypto");
const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");

const sig = crypto.sign(null, Buffer.from("hello"), privateKey);
console.log(crypto.verify(null, Buffer.from("hello"), publicKey, sig)); // true
console.log(crypto.verify(null, Buffer.from("hellx"), publicKey, sig)); // false(改ざん)
```
