---
name: "クラウドの費用の基礎"
category: IT知識
subcategory: "クラウド"
summary: "使った分だけ払う従量課金の仕組みと、費用が増える原因・減らす方法を知る。"
claim: "クラウドの費用は、使った量と時間で決まる。見える化して、減らす。"
operationSteps:
  - label: "何に費用がかかるかを知る"
    note: "計算(サーバーの稼働時間)、保管(データ量)、通信(転送量)などの単位で課金される"
  - label: "使用量を見える化する"
    note: "サービスごと、プロジェクトごとの費用を、ダッシュボードで確認する"
  - label: "無駄を見つける"
    note: "使われていないサーバーや、大きすぎる構成、不要なデータを探す"
  - label: "構成を見直す"
    note: "サイズを小さくする、使わない時間は止める、割引の仕組みを使う"
  - label: "上限と通知を設定する"
    note: "予算を決め、超えそうなときに通知が来るようにする"
quiz:
  - question: "クラウドの費用を管理する基本として適切なものはどれか"
    choices:
      - "費用を見える化して、使っていないものを止める"
      - "費用は気にせず使う"
      - "何も確認しない"
    answer: 0
    explanation: "どこにかかっているかを把握するのが、最初の一歩。"
visual:
  approx: 金額は説明用の例
  bars:
    - id: compute
      label: 計算(稼働時間)
      tone: blue
    - id: storage
      label: 保管(データ量)
      tone: cyan
    - id: transfer
      label: 通信(転送量)
      tone: violet
    - id: budget
      label: 予算の上限
      tone: amber
  kind: bars
  legend:
    - key: use
      label: 使われている分
      mark: 使
      tone: blue
    - key: waste
      label: 無駄が見つかった分
      mark: 無
      tone: pink
    - key: cap
      label: 予算の上限
      mark: 予
      tone: amber
  max: 100
  question: 月額の費用は、見直すとどうなる?
  scaleLabel: 月額費用の内訳
  steps:
    - callout:
        label: 合計/月
        value: 125千円
      labels:
        budget: 未設定
      short: 課金の単位
      state:
        compute: use
        storage: use
        transfer: use
      values:
        budget: 0
        compute: 60
        storage: 25
        transfer: 40
      verdict: 費用は稼働時間・保管量・転送量の単位で積み上がる
    - focus:
        - compute
        - transfer
      short: 見える化
      verdict: 内訳にすると、計算60千円と通信40千円が大きいと分かる
    - focus:
        - compute
        - storage
      short: 無駄探し
      state:
        compute: waste
        storage: waste
      verdict: △ 止め忘れたテスト環境など計算の25千円分と、不要なデータなど保管の10千円分が無駄として見つかった
    - callout:
        label: 合計/月
        value: 90千円
      short: 見直し
      state:
        compute: use
        storage: use
      values:
        compute: 35
        storage: 15
        transfer: 40
      verdict: ○ 使わない時間は止めてサイズを下げ、不要なデータも消して125千円から90千円へ
    - focus:
        - budget
      labels:
        budget: 上限の手前で通知
      short: 上限と通知
      state:
        budget: cap
      values:
        budget: 100
      verdict: 予算100千円を超えそうな時点で通知が来るようにする
  summary: 従量課金は、内訳を見える化して無駄を止め、上限と通知で守る。割引は使用量が安定してから検討する。
  unit: 千円/月
tips:
  - テスト用環境には作成時に期限を付け、期限が来たら止める運用にすると止め忘れを防げる
  - 費用が急に増えたら、まずサービス別の内訳で増えた項目を特定し、外へ出る転送量も含めて確かめるとよい
  - 予算通知は上限の手前にも置き、超える前に気づける段階を作るとよい
---

## 概要

クラウドは、使った分だけ支払う**従量課金**が基本。便利な反面、使い方を誤ると、想定以上の費用になる。費用がどこにかかっているかを見える化し、無駄を減らす取り組みが欠かせない。

## 基礎文法

| 費用の種類 | 例 |
| --- | --- |
| 計算 | 仮想サーバーの稼働時間 |
| 保管 | ストレージのデータ量 |
| 通信 | 外へ出るデータの転送量 |

## つまずきやすい点

- 使っていない環境を止め忘れると、費用がかかり続ける。テスト用の環境は、期限を決める
- 外へ出る通信(転送量)は、気づかないうちに増えやすい。構成によって、費用が大きく変わる
- 割引の仕組み(長期の契約など)は、使い方が変わると、かえって無駄になる。使用量が安定してから検討する

## 実装例(コード)

```text
# 費用の見積もりの考え方(数値は説明用)
費用 = 稼働時間 × 単価 + 保管量 × 単価 + 転送量 × 単価
```
