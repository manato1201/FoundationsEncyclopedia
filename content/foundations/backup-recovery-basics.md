---
name: "バックアップとリカバリの基礎(RPO・RTO)"
category: IT知識
subcategory: "データベース"
summary: "データをいつの時点まで戻せるか(RPO)と、どれくらいで復旧するか(RTO)を決めて備える。"
claim: "バックアップは、取るだけでなく、戻せることを確かめて初めて意味がある。"
operationSteps:
  - label: "守りたいデータを決める"
    note: "どのデータが失われると困るかを洗い出す"
  - label: "RPOとRTOを決める"
    note: "RPO: どの時点までのデータを戻したいか。RTO: どのくらいの時間で復旧したいか"
  - label: "バックアップの方法と頻度を決める"
    note: "フルバックアップと差分・増分、取得の間隔を、RPOに合わせて決める"
  - label: "別の場所に保管する"
    note: "元のデータと同じ場所に置くと、障害で一緒に失われる。離れた場所にも置く"
  - label: "定期的に復元を試す"
    note: "実際に戻せるかを、定期的に確かめる"
quiz:
  - question: "RPOが表すものはどれか"
    choices:
      - "どの時点までのデータを戻したいかの目標"
      - "復旧にかかる時間の目標"
      - "バックアップの容量"
    answer: 0
    explanation: "復旧にかかる時間の目標は、RTO。"
visual:
  kind: timeline
  question: 9時に障害が起きたら、データはいつまで戻って、何時に復旧する?
  duration: 14
  tick: 1
  unit: 時
  tracks:
    - id: prod
      label: 本番データ
      tone: blue
    - id: backup
      label: バックアップ
      tone: cyan
    - id: restore
      label: 復旧作業
      tone: green
  spans:
    - id: normal
      from: 0
      to: 9
      label: 通常運用(注文データが増える)
      track: prod
      tone: blue
    - id: lost
      from: 8
      to: 9
      label: 失われる1時間分
      track: prod
      tone: pink
      hidden: true
    - id: hourly
      from: 0
      to: 8
      label: 1時間ごとに取得
      track: backup
      tone: cyan
      hidden: true
    - id: remote
      from: 8
      to: 14
      label: 遠隔地の保管(8時分が残る)
      track: backup
      tone: violet
      hidden: true
    - id: rto
      from: 9
      to: 13
      label: 復旧作業(RTO 4時間)
      track: restore
      tone: green
      hidden: true
  events:
    - id: fail
      t: 9
      label: 障害発生
      track: prod
      hidden: true
    - id: back
      t: 13
      label: 復旧完了
      track: restore
      hidden: true
  steps:
    - short: 守るデータ
      playhead: 0
      focus:
        - normal
      verdict: まず注文データなど、失われると困るものを洗い出す
    - short: RPO・RTO
      reveal:
        - lost
        - fail
        - rto
        - back
      playhead: 9
      focus:
        - lost
        - rto
      verdict: RPO 1時間=8時まで戻す、RTO 4時間=13時までに復旧する、と先に決める
    - short: 取得の間隔
      reveal:
        - hourly
      playhead: 8
      focus:
        - hourly
      keys:
        backup:
          - t: 8
            label: 最後の取得 8時
      verdict: RPO 1時間に合わせ、取得は1時間ごと。間隔を空けるほど失われる分が増える
    - short: 別の場所へ
      reveal:
        - remote
      focus:
        - remote
      verdict: ○ 8時分を遠隔地にも置く。本番と同じ場所だけだと、障害で一緒に失われる
    - short: 復元を試す
      playhead: 13
      focus:
        - rto
        - back
      keys:
        restore:
          - t: 9
            label: 復元開始
          - t: 13
            label: 戻せた
      verdict: ○ 実際に戻して13時に復旧できるか確かめる。試していない取得は使えるとは限らない
  summary:
    columns:
      - 決めること
      - この例
    rows:
      - label: RPO(戻せる時点)
        cells:
          - 1時間前まで
          - 障害9時→8時分に戻す
      - label: RTO(復旧までの時間)
        cells:
          - 4時間以内
          - 9時開始→13時完了
    note: 取得の間隔はRPO、復元の速さはRTOに合わせて設計し、定期的に復元を試す
tips:
  - 取得が成功した通知だけで安心せず、別の環境へ実際に復元して中身を開くところまでを定期作業にする
  - 保管先は本番と権限を分け、本番の管理者権限を奪われても消せない置き方にする
  - RPOとRTOは技術者だけで決めず、1時間分の注文を失う損失を業務側と金額で確認して決める
---

## 概要

データの消失に備えて、**バックアップ**を取る。どれだけ前の時点まで戻せるか(**RPO**)、どれだけの時間で復旧するか(**RTO**)を、先に決めておくと、方法や頻度を選びやすい。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| RPO | 戻せる時点の目標(例: 1時間前まで) |
| RTO | 復旧にかかる時間の目標(例: 4時間以内) |
| フル / 増分 | 全体を取る / 前回からの変更だけを取る |

## つまずきやすい点

- **復元を試していないバックアップは、使えるとは限らない**。定期的に、実際に戻す練習をする
- バックアップを、元のデータと同じ場所や同じ権限に置くと、一緒に失われたり、一緒に壊されたりする
- 取得の間隔が長いほど、失われるデータが増える。RPOに合わせて決める

## 実装例(コード)

```bash
# PostgreSQLの例: データベースをファイルに書き出す
pg_dump mydb > backup.sql
# 復元の例
psql mydb_restore < backup.sql
```
