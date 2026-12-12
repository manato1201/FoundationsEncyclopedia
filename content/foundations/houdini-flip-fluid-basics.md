---
name: "FLIP流体の基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "水のような液体を、粒子で動かすシミュレーション。容器と流れ込む水を設定して作る。"
operationSteps:
  - label: "流体の元になる形を用意する"
    note: "水として動かしたい形(水の塊や、流れ出る場所)を用意する"
  - label: "容器を用意する"
    note: "水が当たる、器・地面などを、衝突の対象にする"
  - label: "FLIPソルバーで計算する"
    note: "粒子の動きを、時間ごとに計算する"
  - label: "粒子から水面を作る"
    note: "粒子の位置から、表面のメッシュを作る"
  - label: "キャッシュして仕上げる"
    note: "重い計算の結果は、保存してから、質感やレンダリングへ進む"
visual:
  kind: grid
  question: 粒子の水は、容器に当たってどう広がる?
  legend:
    - key: particle
      label: 水の粒子
      tone: cyan
      mark: 粒
    - key: wall
      label: 容器・地面
      tone: gray
      mark: 器
    - key: surface
      label: 水面メッシュ
      tone: blue
      mark: 面
  rows:
    - 上
    - 中上
    - 中下
    - 底
  cols:
    - x0
    - x1
    - x2
    - x3
    - x4
    - x5
  steps:
    - short: 元の形
      verdict: ○ 水の塊を粒子の集まりとして置く
      cells:
        0,1: particle
        0,2: particle
        1,1: particle
        1,2: particle
      values:
        0,1: ・
        0,2: ・
        1,1: ・
        1,2: ・
    - short: 容器
      verdict: ○ 地面と壁をコライダーにする。当たる相手が要る
      cells:
        3,0: wall
        3,1: wall
        3,2: wall
        3,3: wall
        3,4: wall
        3,5: wall
        2,5: wall
      values:
        3,0: 床
        3,5: 床
        2,5: 壁
    - short: 計算
      verdict: ○ 粒子が落ちて床で横に広がり、壁で止まる
      clear: true
      cells:
        3,0: wall
        3,1: wall
        3,2: wall
        3,3: wall
        3,4: wall
        3,5: wall
        2,5: wall
        2,1: particle
        2,2: particle
        2,3: particle
        2,4: particle
      values:
        3,0: 床
        3,5: 床
        2,5: 壁
        2,1: ・
        2,2: ・
        2,3: ・
        2,4: ・
      focus:
        - 2,4
    - short: 水面を作る
      verdict: ○ 粒子の位置から表面メッシュを作り、水らしく見せる
      cells:
        2,1: surface
        2,2: surface
        2,3: surface
        2,4: surface
      values:
        2,1: 面
        2,2: 面
        2,3: 面
        2,4: 面
    - short: キャッシュ
      verdict: ○ 重い計算は保存してから質感とレンダリングへ進む
      focus:
        - 2,2
        - 2,3
  summary: FLIPは粒子で動きを計算し、最後に粒子から水面メッシュを作る。
tips:
  - まず粒子数を少なくして流れを確かめ、決まってから密度を上げるとよい
  - 途中フレームだけは直せず、そのフレーム以降の再計算が要る。保存した状態から再開できる場合もある
  - 水が容器をすり抜ける場合は、コライダーの設定と粒子の細かさを確かめる
---

## 概要

**FLIP**は、液体を**粒子**で表して動かす、シミュレーションの方法。水の塊、水しぶき、流れなどを作れる。計算は重いので、結果をキャッシュ(保存)しながら進める。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| 粒子 | 水の動きを表す点 |
| コライダー | 水が当たる物体 |
| 水面 | 粒子から作る、表面のメッシュ |

## つまずきやすい点

- 粒子の数が多いと、計算時間とメモリが増える。まず小さな規模で試す
- シミュレーションは、最初のフレームから順に計算する。途中のフレームだけを再計算できない
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れの目安
水の形 → コライダー → FLIPソルバー → 表面のメッシュ → キャッシュ → レンダリング
```
