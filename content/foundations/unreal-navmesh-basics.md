---
name: "ナビゲーションメッシュの基礎(Unreal Engine)"
category: ツール別
subcategory: "UnrealEngine"
summary: "AIが歩ける範囲を示すデータ。Nav Mesh Bounds Volumeで範囲を決める。"
operationSteps:
  - label: "範囲を決める"
    note: "Nav Mesh Bounds Volumeを置き、歩ける範囲を囲む"
  - label: "ナビメッシュを生成する"
    note: "ボリューム内の地形から、歩ける面が、自動で作られる"
  - label: "表示して確認する"
    note: "Pキーで、ナビメッシュを表示し、歩ける範囲を確かめる"
  - label: "AIに移動を命じる"
    note: "Move Toなどで、目的地を指定すると、経路を探して移動する"
  - label: "障害物を設定する"
    note: "動く障害物や、通れない場所は、ナビゲーションに反映させる"
visual:
  cols:
    - 西1
    - 西2
    - 中央
    - 東1
    - 東2
  initial:
    - - ''
      - ''
      - ''
      - ''
      - ''
    - - ''
      - ''
      - 壁
      - ''
      - ''
    - - AI
      - ''
      - 壁
      - ''
      - 目的地
    - - ''
      - ''
      - 壁
      - ''
      - ''
    - - ''
      - ''
      - ''
      - ''
      - ''
  kind: grid
  legend:
    - key: walk
      label: 歩ける面
      mark: 歩
      tone: green
    - key: wall
      label: 通れない壁
      mark: 壁
      tone: gray
    - key: path
      label: 選んだ経路
      mark: 路
      tone: cyan
  question: 壁のある部屋で、AIは目的地までどう進む?
  rows:
    - 北1
    - 北2
    - 中
    - 南1
    - 南2
  steps:
    - focus:
        - 0,0
        - 0,4
        - 4,0
        - 4,4
      short: 範囲
      verdict: Nav Mesh Bounds Volumeで部屋全体を囲む
    - cells:
        0,0: walk
        0,1: walk
        0,2: walk
        0,3: walk
        0,4: walk
        1,0: walk
        1,1: walk
        1,2: wall
        1,3: walk
        1,4: walk
        2,0: walk
        2,1: walk
        2,2: wall
        2,3: walk
        2,4: walk
        3,0: walk
        3,1: walk
        3,2: wall
        3,3: walk
        3,4: walk
        4,0: walk
        4,1: walk
        4,2: walk
        4,3: walk
        4,4: walk
      focus:
        - 1,2
        - 2,2
        - 3,2
      short: 生成
      verdict: 壁の3マスを除き、歩ける面が自動で作られる
    - focus:
        - 0,2
        - 4,2
      short: 表示確認
      verdict: Pキーで表示し、壁の上下に回り道があるか確かめる
    - cells:
        0,0: path
        0,1: path
        0,2: path
        0,3: path
        0,4: path
        1,0: path
        1,4: path
        2,0: path
        2,4: path
      focus:
        - 0,2
        - 2,4
      short: 移動命令
      verdict: ○ Move Toで壁を北から回る経路が選ばれる
    - cells:
        0,0: walk
        0,1: walk
        0,2: wall
        0,3: walk
        0,4: walk
        1,0: walk
        1,4: walk
        3,0: path
        3,4: path
        4,0: path
        4,1: path
        4,2: path
        4,3: path
        4,4: path
      focus:
        - 0,2
        - 4,2
      short: 障害物
      values:
        0,2: 障害物
      verdict: 北の通路が塞がると、南回りの経路へ切り替わる
  summary: ナビメッシュは歩ける面の地図。AIはその上だけを通って目的地へ向かう。
tips:
  - AIが動かないときは、目的地がNav Mesh Bounds Volumeの範囲内かPキー表示で確かめる
  - 地形や壁を変えたら、ナビメッシュが更新されて回り道が残っているか確かめる
  - 動く障害物は配置だけでなく、ナビゲーションへ反映される設定か確かめるとよい
---

## 概要

**ナビゲーションメッシュ**(NavMesh)は、AIが**歩ける範囲**を表したデータ。**Nav Mesh Bounds Volume**で範囲を決めると、地形から自動で生成される。AIは、この上で、経路を探して移動する。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| Nav Mesh Bounds Volume | ナビメッシュを作る範囲 |
| Move To | 目的地へ移動させる命令 |

## つまずきやすい点

- ボリュームの範囲外には、ナビメッシュが作られず、AIが移動できない
- 地形を変えたら、ナビメッシュが、更新されるかを確認する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# 流れ
Nav Mesh Bounds Volumeを置く → Pキーで確認 → AIのMove Toで移動
```
