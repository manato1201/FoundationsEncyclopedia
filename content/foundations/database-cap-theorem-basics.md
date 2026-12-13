---
name: "CAP定理の基礎"
category: IT知識
subcategory: データベース
summary: "ネットワーク分断が起きたとき、分散データベースは一貫性と可用性の両方を完全には保てないという定理。"
operationSteps:
  - label: "2つのノードに複製を持つ"
    note: "ノードAとBの両方に在庫10がある"
  - label: "ネットワークが分断される"
    note: "AとBが互いに通信できなくなる"
  - label: "片側に書き込みが来る"
    note: "Aに在庫を9にする更新が届く"
  - label: "応答の仕方を選ぶ"
    note: "答えを止めるか、古い値かもしれないまま答えるか"
  - label: "分断が直った後を見る"
    note: "食い違った値をどうそろえるかが次の問題になる"
visual:
  kind: zones
  question: "分断中に書き込みが来たら、どう答える?"
  legend:
    - { key: val, label: "在庫の値", tone: blue, mark: "値" }
    - { key: cut, label: "分断・対処", tone: pink, mark: "切" }
    - { key: choice, label: "選べる応答", tone: amber, mark: "選" }
  zones:
    - { id: a, label: "ノードA" }
    - { id: mid, label: "AとBの間" }
    - { id: b, label: "ノードB" }
  arrows: false
  items:
    - { id: a10, label: "在庫 10" }
    - { id: a9, label: "在庫 9(更新)" }
    - { id: b10, label: "在庫 10" }
    - { id: b9, label: "在庫 9" }
    - { id: link, label: "通信できる ⇄" }
    - { id: cut, label: "✂ 切断" }
    - { id: cp, label: "CP: 応答を止める" }
    - { id: ap, label: "AP: 古い10で答える" }
    - { id: sync, label: "9と10をそろえる" }
  steps:
    - short: "複製を持つ"
      place: { a10: a, b10: b, link: mid }
      state: { a10: val, b10: val, link: choice }
      highlight: [a10, b10]
      verdict: "平常時はAもBも在庫10。一致している"
    - short: "分断される"
      place: { link: null, cut: mid }
      state: { cut: cut }
      highlight: [cut]
      verdict: "✂ ネットワーク分断。AとBは互いの状態を確認できない"
    - short: "書き込みが来る"
      place: { a10: null, a9: a }
      state: { a9: val }
      highlight: [a9, b10]
      verdict: "Aに在庫9への更新。でもBへ伝えられない。Bは10のまま"
    - short: "応答を選ぶ"
      place: { cp: a, ap: b }
      state: { cp: choice, ap: choice }
      highlight: [cp, ap]
      verdict: "どちらか一方しか選べない。止めて古い値を出さない(CP)か、答えて古い10を見せる(AP)か"
    - short: "分断の後"
      place: { cut: null, cp: null, ap: null, sync: mid, b10: null, b9: b }
      state: { sync: choice, b9: val }
      highlight: [sync, a9, b9]
      verdict: "○ 分断が直れば通常に戻る。可用性優先だった場合は、食い違った9と10をそろえる仕組みが要る"
  summary: "分断中は一貫性と可用性のどちらかを諦める。平常時に両立できない、という話ではない。"
tips:
  - "CAPは分断が起きたときの選択の話。分断がなければ一貫性と可用性は両立しうる"
  - "製品をCPかAPかで一括りにしない。操作や設定ごとに振る舞いが変わる製品が多い"
  - "可用性優先を選ぶなら、食い違った値を後でどうそろえるかまで設計する"
---

## 概要

CAP定理は、分散データベースが次の3つを同時には満たせない、という定理。一貫性(Consistency: どのノードに聞いても最新の値が返る)、可用性(Availability: 要求に必ず応答する)、分断耐性(Partition tolerance: ネットワークが切れても動き続ける)。

## 仕組み

ネットワーク分断は現実に起きるため、分断耐性は前提として受け入れる。そのうえで分断中は、2つの選択肢しか残らない。

- 一貫性優先: 最新かどうか確認できない要求には応答しない。古い値は返さないが、一部が使えなくなる
- 可用性優先: 各ノードが手元の値で応答し続ける。使える代わりに、古い値や食い違った値が見える

分断が直った後は、可用性優先側で生じた食い違いをどう解消するか(どちらを正とするか、両方を残してアプリで解決するか)が問題になる。

## つまずきやすい点

- 「3つのうち2つしか選べない」と平常時の話として読むのは誤り。分断が起きていない間は、一貫性と可用性を両立できる
- 同じ製品でも、読み書きの設定次第で振る舞いが変わることがある。製品名ではなく、操作ごとの保証で判断する
- ここでの一貫性は「最新の値が見えるか」という意味で、トランザクションのACIDの一貫性とは別の概念

## 操作例

```text
1. ノードA・Bとも在庫10
2. AとBの通信が切れる(分断)
3. Aに「在庫を9にする」更新が来る
4. 一貫性優先: 最新か確認できない要求には応答しない(古い10を返さない)
   可用性優先: Aは9に更新し、Bは10のまま読み取りに応答する
5. 通信が戻ったら、食い違いがあれば解消する
```
