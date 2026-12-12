---
name: オブザーバビリティの基礎(ログ・メトリクス・トレース)
category: IT知識
subcategory: クラウド
summary: ログ・メトリクス・トレースの3つで、システムの中で何が起きているかを外から把握する。
claim: "ログは出来事、メトリクスは数、トレースは流れを教えてくれる。"
operationSteps:
  - label: 異常に気づく
    note: メトリクス(エラー率・応答時間など)のグラフやアラートで、いつもと違う数値に気づく
  - label: どの範囲かを絞る
    note: 時間帯、サービス、エンドポイントなどで、影響の範囲を絞り込む
  - label: トレースで流れをたどる
    note: 1つのリクエストが、どのサービスをどの順に通って、どこで時間がかかったかを見る
  - label: ログで詳細を調べる
    note: 該当の時間・リクエストのログから、エラーの内容や入力を調べる
  - label: 原因を直して、数値を確認する
    note: 修正後に、メトリクスが元に戻ったことを確かめる
quiz:
  - question: "1つのリクエストが、複数のサービスをどう通ったかを追うのに向いているものはどれか"
    choices:
      - "ログ"
      - "メトリクス"
      - "トレース"
    answer: 2
    explanation: "トレースは、1つのリクエストの流れを、サービスをまたいで追うための記録。"
visual:
  approx: 数値は説明用の推移
  duration: 60
  events:
    - hidden: true
      id: alert
      label: アラート
      t: 25
      track: err
    - hidden: true
      id: logline
      label: 決済失敗のログ
      t: 40
      track: log
  kind: timeline
  legend:
    - key: metric
      label: メトリクス
      mark: 数
      tone: amber
    - key: trace
      label: トレース
      mark: 流
      tone: cyan
    - key: log
      label: ログ
      mark: 録
      tone: violet
  question: エラー率が跳ね上がったとき、原因はどう絞る?
  spans:
    - from: 22
      hidden: true
      id: gw
      label: ゲートウェイ
      to: 26
      tone: cyan
      track: trace
    - from: 26
      hidden: true
      id: order
      label: 注文
      to: 31
      tone: blue
      track: trace
    - from: 31
      hidden: true
      id: pay
      label: 決済(長い)
      to: 48
      tone: pink
      track: trace
  steps:
    - keys:
        err:
          - t: 0
            v: 1
          - t: 20
            v: 1
          - label: 15%
            t: 25
            v: 15
          - t: 30
            v: 14
      playhead: 25
      reveal:
        - alert
      short: 気づく
      verdict: メトリクスで異常に気づく。エラー率が1%から15%へ跳ね上がった
    - focus:
        - alert
      playhead: 30
      short: 範囲を絞る
      verdict: 25分ごろから、決済まわりのエンドポイントだけが悪いと絞る
    - focus:
        - pay
      playhead: 40
      reveal:
        - gw
        - order
        - pay
      short: トレース
      verdict: △ 1つのリクエストの流れでは、決済の区間だけが長く伸びている
    - focus:
        - logline
      reveal:
        - logline
      short: ログ
      verdict: 同じリクエストIDのログで、決済失敗の内容と入力を確かめる
    - keys:
        err:
          - t: 0
            v: 1
          - t: 20
            v: 1
          - t: 25
            v: 15
          - t: 40
            v: 13
          - t: 50
            v: 2
          - label: 1%
            t: 60
            v: 1
      playhead: 60
      short: 直して確認
      verdict: ○ 修正後、エラー率が1%へ戻ったことをメトリクスで確かめる
  summary: メトリクスで気づき、トレースで場所を絞り、ログで詳細を見る。ログとトレースを同じリクエストIDで結びつけ、メトリクスとは時間帯やエンドポイントで対応付けると調べやすい。
  tick: 10
  tracks:
    - curve: true
      id: err
      label: エラー率(%)
      range:
        - 0
        - 20
      tone: amber
    - id: trace
      label: トレース
      tone: cyan
    - id: log
      label: ログ
      tone: violet
  unit: 分
tips:
  - ログとトレースに同じリクエストIDを付けておくと、異常の時間帯から詳細へすぐ移れる
  - アラートの条件は、利用者に影響する数値に寄せると不要な通知が減る
  - ログに出す項目を決め、パスワードや個人情報が混ざっていないか定期的に確かめる
---

## 概要

**オブザーバビリティ(可観測性)**は、システムの外に出る情報から、内部で何が起きているかを把握できる度合い。主に、次の3種類の情報を使う。

| 種類 | 内容 | 例 |
| --- | --- | --- |
| ログ | 出来事の記録 | 「ユーザーID 5 の決済に失敗した」 |
| メトリクス | 時間ごとの数値 | エラー率、応答時間、CPU使用率 |
| トレース | 1つのリクエストの流れ | ゲートウェイ → 注文 → 決済の各所要時間 |

## 基礎文法

3つは、使う場面が違う。

| 知りたいこと | 向く情報 |
| --- | --- |
| 異常が起きているか | メトリクス |
| どこで時間がかかっているか | トレース |
| 何が起きたか(詳細) | ログ |

## つまずきやすい点

- ログを増やせば良いわけではない。量が多すぎると、必要な情報が見つからず、保存の費用も増える。見る目的に合う情報だけを出す
- 個人情報やパスワードなどを、ログに出してはならない。出力する内容を決めておく
- 3つを別々に見るだけでなく、ログとトレースは同じリクエストIDで結びつけ、メトリクスとは時間帯やエンドポイントで対応付けると調べやすくなる。メトリクスは集計値のため、リクエストIDをラベルに付けると系列数が爆発するので通常は付けない

## 実装例(コード)

```python
import logging

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s request_id=%(request_id)s %(message)s")
# 同じ request_id をログとトレースに付けると、結びつけて調べられる
```
