---
name: ハードエッジとソフトエッジの基礎(Maya)
category: DCC
subcategory: Maya
summary: 辺の陰影を、角として立てるか滑らかにつなぐかを決める。形を変えずに、見た目の硬さを調整できる。
operationSteps:
- label: 立方体を選ぶ
  note: 辺が12本ある形で、陰影の変化を見る
- label: 全ての辺をソフトにする
  note: Mesh DisplayのSoften Edgeで、陰影を滑らかにする
- label: 角にしたい辺を選ぶ
  note: 機械部品の角のように、立てたい辺を選ぶ
- label: その辺をハードにする
  note: Mesh DisplayのHarden Edgeで、角を立てる
- label: 陰影を確認する
  note: 形は同じまま、光の当たり方が変わるか見る
visual:
  kind: mesh
  question: "辺をソフト・ハードに変えると、陰影はどう変わる?"
  view: iso
  legend:
    - { key: soft, label: "ソフト(陰影がつながる)", tone: cyan, mark: "滑" }
    - { key: light, label: "明るい面", tone: amber, mark: "明" }
    - { key: mid, label: "中間の面", tone: blue, mark: "中" }
    - { key: dark, label: "暗い面", tone: violet, mark: "暗" }
  verts:
    a: [0, 0, 0]
    b: [1, 0, 0]
    c: [1, 0, 1]
    d: [0, 0, 1]
    e: [0, 1, 0]
    f: [1, 1, 0]
    g: [1, 1, 1]
    h: [0, 1, 1]
  faces:
    bottom: [a, b, c, d]
    top: [e, f, g, h]
    front: [d, c, g, h]
    back: [a, b, f, e]
    left: [a, d, h, e]
    right: [b, c, g, f]
  steps:
    - short: "選ぶ"
      select: { edges: [[a, b], [b, c], [c, d], [d, a], [e, f], [f, g], [g, h], [h, e], [c, g], [h, d], [b, f], [e, a]] }
      state: { top: light, front: mid, right: dark, bottom: dark, back: mid, left: dark }
      callout: { value: "12 辺", label: "全てハード" }
      verdict: "立方体の辺は12本。全てハードなら、面ごとに明・中・暗と陰影が分かれる"
    - short: "ソフトにする"
      select: {}
      state: { top: soft, front: soft, right: soft, bottom: soft, back: soft, left: soft }
      verdict: "Soften Edgeで全辺を滑らかにすると、角をまたいで陰影がつながる"
    - short: "辺を選ぶ"
      select: { edges: [[g, h]] }
      verdict: "角として立てたい辺を1本選ぶ(上面と前面の境目)"
    - short: "ハードにする"
      select: { edges: [[g, h]] }
      state: { top: light, front: mid }
      verdict: "Harden Edgeでその辺だけ角が立ち、上面と前面で陰影が分かれる"
    - short: "確認"
      select: {}
      state: { top: light, front: mid, right: soft, bottom: soft, back: soft, left: soft }
      callout: { value: "12 辺", label: "形は同じ" }
      verdict: "○ 頂点も面も変わらず、法線の扱いだけで見た目の硬さが変わる"
  summary: "ソフトは法線を平均して滑らかに、ハードは法線を分けて角を立てる。"
tips:
- 全体をソフトにしてから、立てたい辺だけをハードにすると管理しやすい
- 陰影が直らないときは、法線が固定されていないか確認する
- 書き出し先で陰影が変わる場合は、FBX等の法線・接線やスムージンググループの保持設定を確かめる
---

## 概要

**ハードエッジ**と**ソフトエッジ**は、辺を境に陰影を分けるか、滑らかにつなぐかの設定。頂点や面の位置は変わらず、面の向きを表す**法線**の扱いだけが変わる。機械部品はハードに、生き物や布はソフトに寄せると質感が合う。

## 仕組み

| 設定 | 法線の扱い | 見た目 |
| --- | --- | --- |
| ソフトエッジ | 辺の両側で平均する | 角をまたいで滑らかにつながる |
| ハードエッジ | 辺の両側で分ける | 角が立って見える |

Mesh DisplayメニューのSoften EdgeとHarden Edgeで切り替える。細分化の角を残すクリースとは別の仕組みである。

## つまずきやすい点

- 法線が固定(ロック)されていると、ソフト・ハードを変えても陰影が変わらないことがある
- 全辺ソフトの立方体は、形が丸くなったわけではない。輪郭は直線のままである
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. 立方体を作り、全ての辺を選んでSoften Edgeを実行する。
2. 陰影が滑らかにつながることを確かめる。
3. 上面の辺だけを選んでHarden Edgeを実行する。
4. 形が同じまま、角の見え方だけが変わることを確認する。
