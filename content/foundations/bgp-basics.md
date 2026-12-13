---
name: BGPとASの基礎
category: IT知識
subcategory: ネットワーク
summary: インターネットはASという組織単位の網の集合で、BGPがAS間で経路情報を交換して全体をつなぐ。
operationSteps:
  - label: AS同士が接続する
    note: ISPや大企業が自律システムとして相互接続する
  - label: 経路情報を広告する
    note: 自分が届けられるアドレス帯を隣へ知らせる
  - label: 経路を選んで表に入れる
    note: ポリシーとASの経由数等で最適な経路を選ぶ
  - label: 障害時は経路を引き直す
    note: 広告の取り下げで迂回路へ切り替わる
visual:
  kind: graph
  question: "世界中の網は、どうやって宛先への道を知る?"
  directed: true
  legend:
    - { key: "adv", label: "経路の広告", tone: "amber", mark: "広" }
    - { key: "path", label: "選ばれた経路", tone: "green", mark: "→" }
    - { key: "lost", label: "消えた経路", tone: "gray", mark: "×" }
  nodes:
    - { id: "as1", label: "AS1", x: 8, y: 50 }
    - { id: "as2", label: "AS2", x: 36, y: 22 }
    - { id: "as3", label: "AS3", x: 36, y: 78 }
    - { id: "as4", label: "AS4", x: 64, y: 50 }
    - { id: "dst", label: "宛先網", x: 92, y: 50 }
  edges:
    - { from: "dst", to: "as4" }
    - { from: "as4", to: "as2" }
    - { from: "as4", to: "as3" }
    - { from: "as2", to: "as1" }
    - { from: "as3", to: "as1" }
  steps:
    - short: "相互接続"
      focus: ["as1", "as2", "as3", "as4", "dst"]
      verdict: "インターネットはAS(組織ごとの網)が相互接続した集合体"
    - short: "広告"
      edges: { "dst>as4": "adv", "as4>as2": "adv", "as4>as3": "adv" }
      verdict: "宛先網は「このアドレス帯は自分へ」と隣のASへ広告し、伝播する"
    - short: "経路選択"
      edges: { "dst>as4": "path", "as4>as2": "path", "as2>as1": "path" }
      nodes: { as1: "path", as2: "path" }
      verdict: "AS1は届いた候補からポリシーと経由AS数等で、AS2経由の経路を選ぶ"
    - short: "障害時の迂回"
      edges: { "as2>as1": "lost", "as4>as2": "lost", "as4>as3": "path", "as3>as1": "path" }
      nodes: { as2: "lost", as3: "path" }
      verdict: "○ AS2経由の経路が消えれば広告が取り下げられ、AS3経由へ切り替わる"
  summary: "AS間で経路を広告し合い、各ASが選んだ経路の連なりで世界がつながる。"
tips:
  - BGPの誤広告は他組織の通信を吸い込む事故になるため、広告範囲の検証が重要
  - 自社でBGPを使うにはAS番号とアドレス帯の割り当てが前提になる
  - 通信障害の切り分けでは、自分の網の問題か上流の経路問題かを分けて考える
---

## 概要

インターネットは1つの巨大な網ではなく、ISPや大企業などが運営するAS(自律システム)という網の集合体。AS同士が経路情報を交換するプロトコルがBGP(Border Gateway Protocol)で、これにより世界中のアドレスへの道筋が成立している。

## 仕組み

- 各ASは番号(AS番号)を持ち、自分が届けられるIPアドレス帯を隣のASへ「広告」する
- 広告はASからASへ伝播し、経由したASの並び(ASパス)が付いてくる
- 各ASは候補経路の中から、自組織のポリシー(契約関係・費用)やASパスの長さ等で1本を選ぶ。最速が常に選ばれるわけではない
- 障害で経路が消えると広告が取り下げられ、別の候補へ切り替わる

## つまずきやすい点

- BGPは「相手の広告を信じる」性質が強く、誤った広告が他組織の通信を吸い込む事故(経路ハイジャック)が起きうる。広告の正当性を検証する仕組み(RPKI等)が普及しつつある
- 家庭や小規模組織は通常BGPを使わず、ISPの網の中でデフォルトルートに頼る
- 経路選択は組織のポリシー次第のため、地理的に遠回りする通信も珍しくない
- 大規模障害では経路の再計算が連鎖し、復旧まで時間がかかることがある

## 実装例(操作例)

BGPルーターでの確認は機種ごとのCLIを使う。概念的には次の情報を確認する:

```text
- 隣接ASとの接続状態(Establishedになっているか)
- 受け取っている経路の数と、選ばれた経路のASパス
- 自分が広告しているアドレス帯が意図通りか
```

自組織でBGPを始める場合は、AS番号とアドレス帯の割り当て、上流ISPとの接続契約が前提になる。
