---
name: "障害対応とポストモーテムの基礎"
category: IT知識
subcategory: "ソフトウェア工学・開発プロセス"
summary: "障害が起きたときの対応の流れと、あとで振り返って再発を防ぐための記録の書き方。"
claim: "障害は、まず復旧し、あとで原因を責めずに振り返る。"
operationSteps:
  - label: "障害を検知する"
    note: "監視のアラートや、利用者からの報告で、問題に気づく"
  - label: "影響を確認して連絡する"
    note: "どの機能・どの利用者に影響があるかを確認し、関係者に連絡する"
  - label: "まず復旧を優先する"
    note: "原因の究明より先に、元の状態へ戻す(切り戻しなど)"
  - label: "原因を調べる"
    note: "復旧後に、ログや記録から、原因を調べる"
  - label: "ポストモーテムを書く"
    note: "経緯・原因・影響・再発防止の策を、責任の追及ではなく、仕組みの改善として記録する"
quiz:
  - question: "障害対応で、まず優先すべきことはどれか"
    choices:
      - "復旧(影響を止めること)"
      - "責任者の特定"
      - "原因の完全な解明"
    answer: 0
    explanation: "原因の調査は、復旧のあとに行う。"
visual:
  kind: timeline
  question: 障害が起きたら、原因究明と復旧のどちらを先にする?
  duration: 120
  unit: 分
  tick: 20
  tracks:
    - id: impact
      label: 影響を受けた利用者(%)
      curve: true
      range:
        - 0
        - 100
      tone: pink
    - id: work
      label: 対応
  events:
    - id: detect
      t: 10
      label: アラートで検知
      track: work
    - id: contact
      t: 20
      label: 関係者へ連絡
      track: work
      hidden: true
    - id: rollback
      t: 40
      label: 切り戻し
      track: work
      hidden: true
    - id: recover
      t: 60
      label: 復旧
      track: work
      hidden: true
    - id: postmortem
      t: 110
      label: ポストモーテム
      track: work
      hidden: true
  steps:
    - short: 検知
      playhead: 10
      keys:
        impact:
          - t: 0
            v: 0
          - t: 10
            v: 80
            label: 影響80%
      focus:
        - detect
      verdict: △ 監視アラートで障害に気づく。影響は利用者の8割に及ぶ
    - short: 影響と連絡
      playhead: 20
      reveal:
        - contact
      focus:
        - contact
      verdict: どの機能・どの利用者に影響があるか確認し、関係者に連絡する
    - short: 復旧を優先
      playhead: 40
      reveal:
        - rollback
      keys:
        impact:
          - t: 0
            v: 0
          - t: 10
            v: 80
          - t: 40
            v: 80
          - t: 60
            v: 0
            label: 影響0%
      focus:
        - rollback
      verdict: 原因が分からなくても、まず切り戻して影響を止める
    - short: 原因を調べる
      playhead: 70
      reveal:
        - recover
      focus:
        - recover
      verdict: ○ 60分で復旧。そのあとログから原因を調べる
    - short: 振り返る
      playhead: 110
      reveal:
        - postmortem
      focus:
        - postmortem
      verdict: 経緯・原因・再発防止を、個人を責めず仕組みの改善として記録する
  summary: まず復旧して影響を止め、原因調査とポストモーテムはそのあと。対策には担当と期限を決める。
tips:
  - 原因が不明でも切り戻しで戻せるか先に考えると、影響時間を短くできる
  - ポストモーテムの対策には担当と期限を付け、実行されたか後で確かめるとよい
  - 時系列は対応中に時刻つきでメモすると、振り返りで正確に書ける
---

## 概要

システムに障害が起きたときは、**復旧を最優先**に、状況を共有しながら対応する。収まったあとに、**ポストモーテム**(振り返り)を書く。個人を責めるのではなく、**仕組みのどこを直せば再発しないか**を考える。

## 基礎文法

| 段階 | 内容 |
| --- | --- |
| 検知・連絡 | 気づいて、関係者へ知らせる |
| 復旧 | 影響を止める(原因は後でよい) |
| ポストモーテム | 経緯・原因・再発防止を記録する |

## つまずきやすい点

- 原因が分からなくても、まず切り戻しなどで復旧できないかを考える
- 個人の責任を追及すると、問題が隠されやすくなる。仕組みの改善に焦点を当てる
- ポストモーテムで決めた対策が、実行されないと意味がない。担当と期限を決める

## 実装例(コード)

```text
# ポストモーテムの項目の例
概要 / 影響 / 時系列 / 原因 / うまくいったこと / 改善点(担当・期限)
```
