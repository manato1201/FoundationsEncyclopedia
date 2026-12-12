---
name: LOD(Level of Detail)の基礎
category: Framework
subcategory: ゲームエンジン基盤
masteryBadge: review
summary: カメラからの距離に応じて、オブジェクトのポリゴン数やテクスチャ解像度を段階的に下げる最適化テクニック。
operationSteps:
  - label: "複数の詳細度のモデルを用意する"
    note: "細かいモデルと、簡略化したモデルを用意する"
  - label: "カメラからの距離を測る"
    note: "オブジェクトとカメラの距離を計算する"
  - label: "距離に応じてモデルを選ぶ"
    note: "近いと細かく、遠いと簡略したモデルを使う"
  - label: "切り替わりを滑らかにする"
    note: "切り替えの境目で、目立たないよう調整する"
  - label: "負荷が下がる"
    note: "遠くのものの描画が軽くなる"
visual:
  kind: tiers
  question: 遠くの木まで、近くの木と同じ細かさで描く必要はある?
  legend:
    - key: near
      label: LOD0 高精細
      tone: green
      mark: 近
    - key: mid
      label: LOD1 中精細
      tone: cyan
      mark: 中
    - key: far
      label: LOD2 低精細
      tone: gray
      mark: 遠
    - key: chosen
      label: いま使う
      tone: pink
      mark: ▶
  steps:
    - short: モデルを用意
      focus:
        - lod0
        - lod1
        - lod2
      verdict: 同じ木に、細かい物から簡略な物まで複数の詳細度を用意する
    - short: 距離を測る
      focus:
        - lod0
      state:
        lod0: chosen
      verdict: カメラとの距離を測る。近い木は画面で大きく見える
    - short: 距離で選ぶ
      focus:
        - lod1
        - lod2
      state:
        lod0: near
        lod1: chosen
      verdict: 10mまではLOD0、50mまではLOD1、それ以遠はLOD2の200ポリゴンで足りる
    - short: 切り替え
      focus:
        - lod0
        - lod1
      verdict: △ 境目で急に変わるとポッピングが目立つので、ブレンドで滑らかにする
    - short: 負荷が下がる
      focus:
        - lod2
      state:
        lod1: mid
        lod2: chosen
      callout:
        value: 200 / 10,000
        label: 遠くのポリゴン数
      verdict: ○ 遠くの物は50分の1のポリゴンで描けるので、全体の負荷が下がる
  summary: 距離に応じて詳細度を落とす。切り替わりのポッピングと、LODモデルを用意する手間が代償。
  scale:
    label: ポリゴン数(対数の目安)
    ticks:
      - '100'
      - 1,000
      - 10,000
  columns:
    value: ポリゴン数
    extra: 使う距離
  tiers:
    - id: lod0
      label: LOD0 高精細
      key: near
      bar: 100
      value: 10,000
      extra: 0〜10m
    - id: lod1
      label: LOD1 中精細
      key: mid
      bar: 65
      value: 2,000
      extra: 10〜50m
    - id: lod2
      label: LOD2 低精細
      key: far
      bar: 15
      value: '200'
      extra: 50m〜
tips:
  - 切り替わる距離で見た目が跳ねる場合は、境目にブレンドを入れてポッピングを目立たなくするとよい
  - LODモデルの用意自体に手間がかかるので、自動削減ツールと手動調整の分担を先に決めるとよい
  - カメラが速く動くシーンでは切り替えが頻発するので、移動速度も考えてLOD距離を設計するとよい
---

## 概要

LOD(Level of Detail、詳細度)は、カメラから遠いオブジェクトほど詳細な形状を必要としないという性質を利用し、距離に応じて低ポリゴンのモデルやテクスチャに自動的に切り替える最適化テクニック。近くでは高精細なモデル、遠くでは簡略化されたモデルを使うことで、見た目の破綻を最小限にしつつ描画負荷を下げる。

## 基礎文法

```
距離 0〜10m:  LOD0(高精細、10,000ポリゴン)
距離 10〜50m: LOD1(中精細、2,000ポリゴン)
距離 50m〜:   LOD2(低精細、200ポリゴン)
```

- ランドスケープ([ランドスケープの基礎](/foundations/unreal-landscape-basics))のような広大な地形システムには、LODの仕組みが標準で組み込まれていることが多い

## つまずきやすい点

- LODの切り替わる距離の設定が粗すぎると、切り替わる瞬間にモデルの見た目が急に変化する「ポッピング」という視覚的な違和感が生じる。切り替わり地点にブレンド(徐々にフェードさせる)処理を加えることで軽減できる
- LODごとに個別のモデルを用意する作業自体にコストがかかる。近年は自動的にポリゴンを削減してLODモデルを生成するツールも普及しているが、複雑な形状では手動の調整が必要になることも多い
- カメラが高速で移動するシーン(レースゲーム等)では、LODの切り替わりタイミングが頻繁に発生し、想定より負荷が高くなることがある。カメラの移動速度も考慮したLOD距離の設計が必要になる場合がある

## 実装例(コード)

```csharp
// UnityのLOD Group設定例(概念的なコード)
lodGroup.SetLODs(new LOD[] {
    new LOD(0.5f, highDetailRenderers),  // 画面の50%以上を占める場合
    new LOD(0.1f, mediumDetailRenderers), // 10%〜50%
    new LOD(0.01f, lowDetailRenderers),   // 1%〜10%
});
```
