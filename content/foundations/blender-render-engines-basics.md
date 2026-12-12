---
name: レンダーエンジン(Eevee/Cycles)の違い
category: DCC
subcategory: Blender
masteryBadge: next
summary: リアルタイム重視のEeveeと、物理的正確さ重視のCycles。目的に応じた使い分けが必要な2大レンダーエンジン。
operationSteps:
  - label: "用途を決める"
    note: "素早い確認が必要か、写実的な仕上がりが必要かを考える"
  - label: "Eeveeを選ぶ場合"
    note: "リアルタイムに近い速さで描画できる。確認や、アニメーションに向く"
  - label: "Cyclesを選ぶ場合"
    note: "光の経路を計算するため、写実的だが、時間がかかる"
  - label: "サンプル数などを設定する"
    note: "品質と時間のバランスを、サンプル数で調整する"
  - label: "レンダリングして確認する"
    note: "仕上がりと所要時間を確認する"
  - label: "必要なら切り替えて比べる"
    note: "同じシーンで、両方を比べて、用途に合うほうを選ぶ"
visual:
  kind: compare
  question: 同じシーンをEeveeとCyclesで描くと、何が違う?
  approx: 所要時間は目安(シーンや環境で変わる)
  columns:
    - id: eevee
      label: Eevee
      tag: REALTIME
      tone: cyan
      units:
        count: 16
        cols: 4
        label: 計算の量(イメージ)
    - id: cycles
      label: Cycles
      tag: PATHTRACING
      tone: violet
      units:
        count: 16
        cols: 4
        label: 計算の量(イメージ)
  steps:
    - short: 用途を決める
      cells:
        eevee:
          lit: 4
          order: row
          text: 確認・アニメーション向け
        cycles:
          lit: 16
          order: all
          text: 写実的な最終出力向け
      verdict: 速さが要るか、写実さが要るかで先に用途を決める
    - short: Eevee
      cells:
        eevee:
          lit: 4
          order: row
          mark: good
          text: リアルタイムに近い速さ
          note: 近似計算で描く
        cycles:
          lit: 16
          order: all
          text: 光の経路を1本ずつ計算
      verdict: Eevee は近似で速く描くので、作業中の確認に向く
    - short: Cycles
      cells:
        eevee:
          lit: 4
          order: row
          text: 反射や影は近似
        cycles:
          lit: 16
          order: all
          mark: good
          text: 物理的に正確な光の挙動
          note: ガラス・金属で差が出る
      verdict: Cycles はパストレーシングで写実的だが、1枚に時間がかかる
    - short: サンプル数
      cells:
        eevee:
          lit: 4
          order: row
          text: TAAサンプルはあるが、ノイズ対策の中心ではない
        cycles:
          lit: 8
          order: row
          mark: fair
          text: 128サンプルでノイズと時間の釣り合い
          note: 増やすほど時間も比例
      verdict: Cycles はサンプル数を増やすほどノイズが減り、時間は比例して増える
    - short: レンダリング
      cells:
        eevee:
          lit: 4
          order: row
          mark: good
          text: すぐ結果が見える
        cycles:
          lit: 16
          order: all
          mark: fair
          text: デノイズ併用で実用時間に収める
      verdict: 仕上がりと所要時間を両方見て、デノイズの要否を決める
    - short: 比べて選ぶ
      cells:
        eevee:
          lit: 4
          order: row
          text: プレビュー・素材確認
        cycles:
          lit: 16
          order: all
          text: 最終の高品質レンダリング
      verdict: ○ 同じシーンで両方を比べ、用途に合うほうを選ぶのが確実
  summary:
    title: 速さか、写実さか
    columns:
      - Eevee
      - Cycles
    rows:
      - label: 速度
        cells:
          - ○ リアルタイムに近い
          - △ 1枚に時間がかかる
      - label: 品質
        cells:
          - △ 近似計算
          - ○ 物理的に正確
      - label: 用途
        cells:
          - プレビュー・確認
          - 最終出力
    note: Eeveeで確認してCyclesで出すと、ガラスや金属の反射・影の印象が変わることがある。
tips:
  - Eeveeで詰めた見た目は、最終エンジンでもう一度確認する。特にガラスと金属は差が出やすい。
  - Cyclesのノイズはサンプル数を上げる前にデノイズと組み合わせると、時間を抑えやすい。
  - ゲームエンジン向け素材は、最終の見た目が向こうのレンダラーで決まる前提で確認する。
---

## 概要

Blenderには標準で2つの主要なレンダーエンジンが搭載されている。Eeveeはゲームエンジンに近いリアルタイムレンダリング技術をベースにしており高速だが近似計算が多く、Cyclesはパストレーシング(光線を物理的にシミュレーションする手法)による高品質だが計算コストの高いレンダリングを行う。

## 基礎文法

| 観点 | Eevee                                      | Cycles                                |
| ---- | ------------------------------------------ | ------------------------------------- |
| 速度 | 高速(リアルタイムに近い)                   | 低速(1枚のレンダリングに時間がかかる) |
| 品質 | 近似計算による見た目重視                   | 物理的に正確な光の挙動                |
| 用途 | プレビュー、リアルタイムアプリ向け素材確認 | 最終的な高品質レンダリング            |

## つまずきやすい点

- Eeveeで見た目を確認しながら作業し、最終的にCyclesでレンダリングすると、反射や影の表現が異なり、見た目の印象が変わることがある。特にガラスや金属のようなマテリアルはこの差が顕著に出やすい
- Cyclesはノイズ(ざらつき)が出やすいレンダリング方式のため、サンプル数(計算回数)を増やすことでノイズを減らせるが、その分レンダリング時間も比例して増加する。ノイズ除去(デノイズ)機能と組み合わせて実用的な時間内に収める工夫が必要になる
- ゲームエンジン(Unity/Unreal)向けにアセットを作る場合、最終的な見た目はゲームエンジン側のレンダラーで決まるため、Blender側でどちらのエンジンを使って確認していたかは、そのままゲーム内の見た目を保証するものではない

## 実装例(コード)

```python
import bpy

# レンダーエンジンをCyclesに切り替える例
bpy.context.scene.render.engine = 'CYCLES'
bpy.context.scene.cycles.samples = 128
```
