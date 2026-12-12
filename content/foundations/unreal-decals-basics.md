---
name: "デカールの基礎"
category: ツール別
subcategory: "UnrealEngine"
summary: "壁や床の表面に、汚れ・ひび・弾痕などを、貼り付ける。"
operationSteps:
  - label: "貼りたい模様を用意する"
    note: "汚れやひびの、テクスチャとマテリアルを用意する"
  - label: "マテリアルをデカール用にする"
    note: "マテリアルのドメインを、デカールに設定する"
  - label: "Decal Actorを置く"
    note: "貼りたい場所に、デカールのActorを配置する"
  - label: "大きさと向きを調整する"
    note: "表面に貼り付く、投影の範囲と向きを調整する"
  - label: "実行中に生成する"
    note: "弾痕などは、当たった場所へ、実行中に生成する"
visual:
  faces:
    wall:
      - a
      - b
      - c
      - d
  kind: mesh
  legend:
    - key: decal
      label: デカール
      mark: 貼
      tone: pink
    - key: proj
      label: 投影範囲
      mark: 投
      tone: blue
  question: 弾痕デカールは、壁のどこにどう貼られる?
  steps:
    - select:
        faces:
          - wall
      short: 模様を用意
      verdict: 汚れや弾痕のテクスチャとマテリアルを用意する
    - short: デカール用にする
      verdict: マテリアルのドメインをデカールに設定し、貼る模様として使える形にする
    - add:
        faces:
          mark:
            - e
            - f
            - g
            - h
          proj:
            - p1
            - p2
            - p3
            - p4
        verts:
          p1:
            - 0.75
            - 0.45
            - 0.9
          p2:
            - 2.25
            - 0.45
            - 0.9
          p3:
            - 2.25
            - 1.95
            - 0.9
          p4:
            - 0.75
            - 1.95
            - 0.9
      short: Actorを置く
      state:
        mark: decal
        proj: proj
      verdict: Decal Actorを壁の前に置くと、投影範囲の表面に模様が貼られる
      view: iso
    - move:
        e:
          - 0.5
          - 0.3
          - 0.05
        f:
          - 2.5
          - 0.3
          - 0.05
        g:
          - 2.5
          - 2
          - 0.05
        h:
          - 0.5
          - 2
          - 0.05
        p1:
          - 0.4
          - 0.15
          - 0.01
        p2:
          - 2.6
          - 0.15
          - 0.01
        p3:
          - 2.6
          - 2.1
          - 0.01
        p4:
          - 0.4
          - 2.1
          - 0.01
      select:
        faces:
          - mark
      short: 大きさと向き
      verdict: 投影の範囲を広げると、弾痕が大きく貼り付く
      view: front
    - add:
        faces:
          mark2:
            - i
            - j
            - k
            - l
        verts:
          i:
            - 2
            - 1.25
            - 0.06
          j:
            - 2.85
            - 1.25
            - 0.06
          k:
            - 2.85
            - 2.05
            - 0.06
          l:
            - 2
            - 2.05
            - 0.06
      select: {}
      short: 実行中に生成
      state:
        mark2: decal
      verdict: ○ 当たった場所へ実行中に生成すると、新しい弾痕が増え、古いものも残る(上限・寿命で消す)
  summary: 投影範囲の中にある表面へ模様を貼る。向きと深さが合わないと意図しない面にも付く。
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 3
      - 0
      - 0
    c:
      - 3
      - 2.2
      - 0
    d:
      - 0
      - 2.2
      - 0
    e:
      - 0.55
      - 0.3
      - 0.05
    f:
      - 2.45
      - 0.3
      - 0.05
    g:
      - 2.45
      - 1.95
      - 0.05
    h:
      - 0.55
      - 1.95
      - 0.05
  view: front
tips:
  - 数が増えると負荷が増えるので、古いものを消すか上限を決めておくとよい
  - 意図しない面に貼られるときは、投影の向きと深さの範囲を確かめる
  - 弾痕のような一時的なものは、寿命を決めて自動で消えるようにするとよい
---

## 概要

**デカール**は、壁や床などの表面に、**汚れ・ひび・弾痕・血痕**などを**貼り付ける**ための仕組み。投影の範囲の中にある表面へ、模様が貼られる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| Decal マテリアル | 貼る模様を表すマテリアル |
| 投影の範囲 | どこまで貼り付くか |

## つまずきやすい点

- 数が増えすぎると、負荷が増える。古いものを消すか、数を制限する
- 投影の向きと深さが合わないと、意図しない面にも貼り付く
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
// 当たった位置にデカールを生成する(型や引数は版によって異なる場合がある)
UGameplayStatics::SpawnDecalAtLocation(GetWorld(), DecalMaterial, FVector(10, 10, 10), Hit.ImpactPoint, Hit.ImpactNormal.Rotation());
```
