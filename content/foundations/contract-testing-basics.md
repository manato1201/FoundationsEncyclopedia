---
name: "契約テストの基礎"
category: Framework
subcategory: テスト・CI
summary: "サービス同士のやり取りの約束(契約)を、利用側と提供側の両方で確かめるテスト。結合の不整合を早く見つける。"
operationSteps:
  - label: "利用側が期待するやり取りを書く"
    note: "要求と応答の形を契約として記録する"
  - label: "利用側は契約の代役でテストする"
    note: "提供側がなくても、自分の処理を確かめられる"
  - label: "提供側が契約を満たすか確かめる"
    note: "記録された要求を実際に送って応答を比べる"
  - label: "提供側の変更で契約が破れる"
    note: "項目名の変更などが、結合前に見つかる"
visual:
  kind: graph
  directed: true
  question: "結合する前に、約束の食い違いをどう見つける?"
  legend:
    - { key: contract, label: "契約の記録", tone: violet, mark: "契" }
    - { key: ok, label: "確認OK", tone: green, mark: "○" }
    - { key: ng, label: "契約違反", tone: pink, mark: "×" }
  nodes:
    - { id: consumer, label: "利用側", x: 12, y: 50 }
    - { id: pact, label: "契約", x: 50, y: 16 }
    - { id: mock, label: "代役", x: 50, y: 84 }
    - { id: provider, label: "提供側", x: 88, y: 50 }
  edges:
    - { from: consumer, to: pact, label: "期待" }
    - { from: consumer, to: mock, label: "確認" }
    - { from: pact, to: provider, label: "再生" }
    - { from: provider, to: pact, label: "応答" }
  steps:
    - { short: "契約を書く", nodes: { consumer: contract, pact: contract }, edges: { "consumer>pact": contract }, notes: { pact: "{ id, name }" }, focus: [pact], verdict: "期待する応答の形(name項目)を契約として記録する" }
    - { short: "利用側の確認", nodes: { consumer: ok, mock: ok }, edges: { "consumer>mock": ok }, notes: { mock: "提供側なしで確認" }, focus: [mock], verdict: "提供側を起動せず、契約の代役で自分の処理を確かめる" }
    - { short: "提供側の確認", nodes: { provider: ok }, edges: { "pact>provider": contract, "provider>pact": ok }, notes: { provider: "name ○" }, focus: [provider], verdict: "記録された要求に対し、契約どおりnameを返す" }
    - { short: "変更で破れる", nodes: { provider: ng, pact: ng }, edges: { "provider>pact": ng }, notes: { provider: "fullName ×", pact: "name欠落" }, focus: [pact, provider], callout: { value: "× 結合前に発見" }, verdict: "× nameをfullNameに変えると、契約違反として見つかる" }
  summary: "約束を記録して両側で確かめることで、結合時の不整合を早い段階で見つける。"
tips:
  - "契約には、利用側が実際に使う項目だけを書くと、提供側の自由な変更を妨げない"
  - "契約の版管理をすると、どの版の組み合わせで確かめたかが追える"
  - "値そのものの正しさは通常のテストで、形の約束は契約テストで、と役割を分ける"
---

## 概要

契約テストは、サービス同士がやり取りする際の約束(要求と応答の形)を記録し、利用側と提供側の両方でその約束を守れているか確かめるテスト。実際に結合して動かす前に、項目名の変更のような食い違いを見つけられる。

## 仕組み

- 利用側が、期待する要求と応答を契約として記録する
- 利用側のテストでは、契約をもとにした代役(モックサーバー)を使って自分の処理を確かめる
- 提供側のテストでは、記録された要求を実際に送り、応答が契約と一致するか確かめる
- どちらか一方の変更で約束が破れれば、その側のテストが失敗して知らせる

## つまずきやすい点

- 契約に細部まで書きすぎると、提供側の無害な変更まで失敗になり、変更が止まる。利用側が使う部分だけを書く
- 契約テストは「形の約束」を確かめるもので、値の正しさや業務の妥当性までは保証しない
- 契約の共有と版管理の仕組みがないと、古い契約で確かめ続けることになる

## 実装例(コード)

契約の記録のイメージ:

```json
{
  "request": { "method": "GET", "path": "/users/1" },
  "response": {
    "status": 200,
    "body": { "id": 1, "name": "例の名前" }
  }
}
```
