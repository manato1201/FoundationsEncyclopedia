---
name: "コンテナイメージのタグとダイジェストの基礎"
category: IT知識
subcategory: コンテナ・仮想化
summary: "タグは付け替えられる名前、ダイジェストは中身から決まる指紋。再現性が要る場面では、どちらで指すかが重要になる。"
operationSteps:
  - label: "イメージにバージョンのタグを付ける"
    note: "例としてapp:1.4.0を公開する"
  - label: "latestタグも同じイメージを指す"
    note: "latestは特別な意味を持たない、ただの名前"
  - label: "新しい版を公開し、latestを付け替える"
    note: "latestの向き先がapp:1.5.0に変わる"
  - label: "タグで指定すると中身が変わりうる"
    note: "同じ指定でも、時期によって違う版が来る"
  - label: "ダイジェストで指して固定する"
    note: "中身から決まるため、指すものが変わらない"
visual:
  kind: graph
  question: "latestを指定すると、いつも同じものが来る?"
  legend:
    - { key: tag, label: "タグ(付け替え可)", tone: amber }
    - { key: img, label: "イメージ", tone: blue }
    - { key: fixed, label: "ダイジェストで固定", tone: green }
    - { key: old, label: "付け替え前の向き先", tone: gray, mark: "旧" }
  directed: true
  nodes:
    - { id: latest, label: "latest", x: 12, y: 25 }
    - { id: v140, label: "1.4.0", x: 12, y: 75 }
    - { id: img140, label: "版1.4.0", x: 55, y: 75 }
    - { id: img150, label: "版1.5.0", x: 55, y: 25, hidden: true }
    - { id: digest, label: "sha256:…", x: 88, y: 75, hidden: true }
  edges:
    - { from: latest, to: img140 }
    - { from: v140, to: img140 }
    - { from: latest, to: img150, hidden: true }
    - { from: digest, to: img140, hidden: true }
  steps:
    - nodes: { v140: tag, img140: img }
      edges: { "v140>img140": tag }
      focus: [v140, img140]
      short: "タグを付ける"
      verdict: "app:1.4.0という名前で、版1.4.0のイメージを公開する"
    - nodes: { latest: tag }
      edges: { "latest>img140": tag }
      focus: [latest]
      short: "latestも指す"
      verdict: "latestも同じイメージを指す。特別な意味はない、ただの名前"
    - nodes: { img150: img }
      edges: { "latest>img140": old, "latest>img150": tag }
      focus: [latest, img150]
      short: "付け替え"
      verdict: "新しい版の公開で、latestの向き先が版1.5.0に付け替わる"
    - focus: [latest]
      callout: { value: "向き先が変わる", label: "タグ指定の弱点" }
      short: "中身が変わる"
      verdict: "× latest指定は、同じ書き方でも時期によって違う版が来る"
    - nodes: { digest: fixed }
      edges: { "digest>img140": fixed }
      focus: [digest, img140]
      short: "固定する"
      verdict: "○ ダイジェストは中身から決まる指紋のため、指すものが変わらない"
  summary: "タグは付け替えられる名前、ダイジェストは中身の指紋。再現性が要る場面ではダイジェストで固定する。"
tips:
  - "本番の指定には、バージョンのタグかダイジェストを使い、latestに頼らない"
  - "タグの上書きを禁止できるレジストリでは、その設定を有効にしておく"
  - "障害調査では、実際に動いていたイメージのダイジェストを記録から辿れるようにする"
---

## 概要

コンテナイメージは、タグという名前で指すのが一般的だが、タグは後から別のイメージへ付け替えられる。中身そのものから計算されるダイジェスト(ハッシュ値)で指せば、同じ中身を指し続けられる。

## 仕組み

- `app:1.4.0` の `1.4.0` がタグ。同じタグを新しいイメージに付け直すこともできる
- `latest` は慣習上の名前であり、「最新の版」を自動で追う仕組みではない。付け替えられなければ古いまま
- ダイジェストは `app@sha256:...` の形で指定し、中身が1ビットでも変われば、ほぼ確実に別の値になる
- バージョンのタグは人間が読みやすく、ダイジェストは機械的な固定に向く

## つまずきやすい点

- `latest` を指定した環境は、再起動や再取得のタイミングで意図せず新しい版に変わることがある
- バージョンのタグでも、上書きが許可されていれば中身は変わりうる。厳密な再現性にはダイジェストが要る
- 「昨日は動いたのに今日は動かない」原因が、タグの付け替えであることは珍しくない

## 実装例(コード)

```bash
# タグで取得する(中身が変わりうる)
docker pull example/app:1.4.0

# ダイジェストで取得する(中身が固定される)
docker pull example/app@sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
```
