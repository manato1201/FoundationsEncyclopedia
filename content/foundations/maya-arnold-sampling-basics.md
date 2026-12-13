---
name: Arnoldのサンプリングの基礎(Maya)
category: DCC
subcategory: Maya
summary: 1ピクセルに何本のレイを飛ばすかを決める設定。ノイズの少なさと、レンダー時間の釣り合いを取る。
operationSteps:
- label: AAサンプル1でレンダーする
  note: Camera (AA)を1にして、ノイズの出方を見る
- label: AAサンプルを2にする
  note: カメラレイが4倍になり、ノイズが減るか確かめる
- label: AAサンプルを4にする
  note: さらに滑らかになるか、時間と合わせて比べる
- label: AAサンプルを8にする
  note: 品質の上限側として、時間の増え方を見る
- label: 採用値を決める
  note: 代表フレームで比べて、本番の値を決める
visual:
  kind: bars
  question: AAサンプルを倍にすると、カメラレイは何倍になる?
  max: 70
  unit: 本
  scaleLabel: 1ピクセルあたりのカメラレイ(AAの2乗)
  legend:
  - key: done
    label: 採用
    tone: green
    mark: 済
  bars:
  - id: aa1
    label: AA 1
    tone: gray
  - id: aa2
    label: AA 2
    tone: cyan
  - id: aa4
    label: AA 4
    tone: blue
  - id: aa8
    label: AA 8
    tone: violet
  steps:
  - short: AA 1
    values:
      aa1: 1
      aa2: 4
      aa4: 16
      aa8: 64
    focus:
    - aa1
    verdict: AAが1ならカメラレイは1ピクセルに1本。速いがノイズが多い
  - short: AA 2
    focus:
    - aa2
    verdict: AAを2にするとレイは2の2乗で4本になる
  - short: AA 4
    focus:
    - aa4
    verdict: AAが4なら16本。AA2の4倍のレイで、ノイズはさらに減る
  - short: AA 8
    focus:
    - aa8
    verdict: AAが8なら64本。品質は上がるが、時間も大きく増える
  - short: 採用を決める
    state:
      aa4: done
    focus:
    - aa4
    verdict: ○ 例えばAA4は16本で、AA8の64本の4分の1。代表フレームで釣り合いを決める
  summary: カメラレイはAAの2乗。倍にするとレイは4倍になるので、上げ幅は慎重に決める。
tips:
- 小さい領域だけをレンダーして比べると、採用値の判断が速くなる
- 間接光のノイズはAAだけでは解けないので、光の種類ごとのサンプルも見る
- 本番の前に代表フレームで測り、全体のレンダー時間を見積もる
---

## 概要

Arnoldの**サンプリング**は、1ピクセルに何本のレイを飛ばして色を決めるかの設定。中心になる**Camera (AA)**サンプルは、値を倍にするとカメラレイが**4倍**になる。ノイズの少なさとレンダー時間は、この釣り合いで決まる。[Arnoldのライト](/foundations/maya-arnold-lights-basics)の設定と合わせて調整する。

## 仕組み

| 設定 | 役割 |
| --- | --- |
| Camera (AA) | 1ピクセルのカメラレイ数。値の2乗が本数になる |
| 拡散・反射などのサンプル | 間接光や反射のノイズを減らす |
| 適応サンプリング | ノイズの多い場所へ、追加のレイを割り当てる仕組み |

AAが1・2・4・8なら、カメラレイは1・4・16・64本になる。時間はレイ数に単純比例しない場合があるため、実測で比べる。

## つまずきやすい点

- AAだけを上げても、間接光由来のノイズは残ることがある
- 静止画で十分な値でも、動画ではノイズのちらつきが目立つことがある
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. レンダー設定でArnoldを選び、Camera (AA)を1にしてレンダーする。
2. AAを2・4・8と変え、ノイズと時間を記録する。
3. ノイズの残る場所を見て、光の種類ごとのサンプルも調整する。
4. 代表フレームで比べて、本番の値を決める。
