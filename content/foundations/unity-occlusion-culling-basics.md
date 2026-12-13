---
name: "オクルージョンカリングの基礎(Unity)"
category: ツール別
subcategory: Unity
summary: "壁の向こうなど、見えない物を描画しない仕組み。事前に見え方を計算しておく。"
operationSteps:
  - label: "遮る物と遮られる物を決める"
    note: "壁など動かない物に、遮る側・遮られる側の印を付ける"
  - label: "事前に計算する(Bake)"
    note: "場所ごとに何が見えるかを、あらかじめ計算して保存する"
  - label: "カメラを動かす"
    note: "カメラの位置に応じて、見える物だけが描画される"
  - label: "壁の向こうを確認する"
    note: "壁に隠れた物が描画されていないことを見る"
  - label: "計算し直す条件を決める"
    note: "地形や壁を変えたら、計算をやり直す"
visual:
  kind: graph
  directed: true
  question: カメラから見て、壁の向こうの物は描画される?
  legend:
  - key: drawn
    label: 描画する
    tone: green
    mark: 描
  - key: culled
    label: 描画しない
    tone: gray
    mark: 省
  - key: changed
    label: 地形が変わった
    tone: amber
    mark: 変
  nodes:
  - id: cam
    label: カメラ
    x: 8
    y: 50
  - id: tree
    label: 木
    x: 34
    y: 14
  - id: wall
    label: 壁
    x: 48
    y: 50
  - id: crate
    label: 木箱
    x: 82
    y: 30
  - id: enemy
    label: 敵
    x: 82
    y: 72
  edges:
  - from: cam
    to: tree
  - from: cam
    to: wall
  - from: cam
    to: crate
  - from: cam
    to: enemy
  steps:
  - short: 印を付ける
    nodes:
      cam: drawn
      tree: drawn
      wall: drawn
      crate: drawn
      enemy: drawn
    focus:
    - wall
    - crate
    - enemy
    notes:
      wall: 遮る側
    verdict: 壁など動かない物に、遮る側・遮られる側の印を付ける
  - short: 計算する
    focus:
    - cam
    - wall
    notes:
      cam: 場所ごとに計算
    verdict: 場所ごとに何が見えるかを事前に計算して保存する(Bake)
  - short: カメラを動かす
    nodes:
      crate: culled
      enemy: culled
    edges:
      cam>tree: drawn
      cam>wall: drawn
      cam>crate: culled
      cam>enemy: culled
    focus:
    - cam
    - wall
    - crate
    - enemy
    verdict: 壁の向こうの木箱と敵は描画されず、描くのは壁と木
  - short: 向こうを確認
    focus:
    - crate
    - enemy
    notes:
      crate: 省かれる
      enemy: 省かれる
    verdict: 隠れた2つは描画を省かれる。見える場所へ回れば再び描かれる
  - short: 計算し直す
    nodes:
      wall: changed
      crate: drawn
      enemy: drawn
    edges:
      cam>crate: drawn
      cam>enemy: drawn
    focus:
    - wall
    notes:
      wall: 壊したら再計算
    verdict: ○ 壁を壊すなど地形を変えたら、計算をやり直して見え方を更新する
  summary: 見えない物を事前計算で省くのがオクルージョンカリング。遮る側は固定物で、地形変更時は再計算する。
tips:
  - "動く物は遮る側にできないので、壁や建物など固定物に印を付ける"
  - "計算の細かさを上げると正確になるが、データ量と計算時間が増える"
  - "物が突然消えるときは、計算結果が古いままになっていないか疑う"
---

## 概要

**オクルージョンカリング**は、壁や建物に遮られて見えない物を描画しない仕組み。カメラの画角の外を省く処理とは別に、「画角の中だが隠れている物」を省く。

## 仕組み

| 項目 | 意味 |
| --- | --- |
| 遮る側(Occluder) | 壁や建物など、視界を遮る固定物 |
| 遮られる側(Occludee) | 隠れたら描画を省いてよい物 |
| Bake | 場所ごとの見え方を事前に計算して保存すること |

実行中は保存した計算結果を使い、カメラ位置に応じて見える物だけを描画する。

## つまずきやすい点

- 事前計算が前提のため、動く物を遮る側にはできない。地形や壁を変えたら計算し直す
- 計算の細かさ(セルの大きさ)を細かくすると正確になるが、データ量が増える
- 開けた場所では隠れる物が少なく、効果は小さい。屋内や市街地で効く

## 操作例

1. 壁や建物など動かない物に、遮る側・遮られる側の印を付ける
2. オクルージョンカリングの画面でBakeを実行する
3. カメラを動かし、壁の向こうの物が描画されていないことを確認する
4. 地形を変更したら、再度Bakeする
