---
name: "ソケットの基礎(Skeletal Mesh)"
category: ツール別
subcategory: "UnrealEngine"
summary: "骨に取り付け位置(ソケット)を作って、武器や装備を、手などへ固定する。"
operationSteps:
  - label: "取り付けたい位置を決める"
    note: "武器を持つ手など、物を取り付けたい場所を決める"
  - label: "骨にソケットを作る"
    note: "スケルタルメッシュの、骨にソケットを追加して、位置と向きを調整する"
  - label: "ソケットを使って取り付ける"
    note: "Attach Component To Componentで、ソケット名を指定して取り付ける"
  - label: "動かして確認する"
    note: "アニメーションを再生して、取り付けた物が追従するかを確かめる"
  - label: "位置を調整する"
    note: "ずれていれば、ソケットの位置や向きを、直す"
visual:
  kind: mesh
  legend:
    - key: socket
      label: ソケット位置
      mark: 付
      tone: amber
    - key: weapon
      label: 取り付けた剣
      mark: 剣
      tone: cyan
  lines:
    - - hip
      - chest
    - - chest
      - head
    - - chest
      - shoulder
    - - shoulder
      - elbow
    - - elbow
      - hand
    - - hip
      - legL
    - - hip
      - legR
    - - chest
      - armL
  question: 手の骨に付けた剣は、腕を振るとどうなる?
  steps:
    - select:
        verts:
          - hand
      short: 位置を決める
      verdict: 剣を持たせる右手の位置を決める
    - add:
        faces:
          socketFace:
            - s1
            - s2
            - s3
            - s4
        verts:
          socket:
            - 2.73
            - 0.83
            - 0.1
          s1:
            - 2.73
            - 1.17
            - 0.1
          s2:
            - 3.07
            - 0.83
            - 0.1
          s3:
            - 2.73
            - 0.49
            - 0.1
          s4:
            - 2.39
            - 0.83
            - 0.1
      select:
        verts:
          - socket
      state:
        socketFace: socket
      short: ソケット作成
      verdict: 手の骨へhand_r_socketを作り向きを調整する
    - add:
        faces:
          sword:
            - grip
            - tip
            - guard
        verts:
          grip:
            - 2.73
            - 0.83
            - 0
          guard:
            - 3.08
            - 1.22
            - 0
          tip:
            - 4.8
            - 0.1
            - 0
      select:
        faces:
          - sword
      short: 取り付ける
      state:
        sword: weapon
      verdict: ○ ソケット名を指定して剣を取り付けた
    - move:
        elbow:
          - 1.85
          - 1.35
          - 0
        grip:
          - 2.58
          - 2.67
          - 0
        guard:
          - 2.78
          - 3.12
          - 0
        hand:
          - 2.65
          - 0.9
          - 0
        socket:
          - 2.58
          - 2.67
          - 0.1
        tip:
          - 4.6
          - 3.35
          - 0
        s1:
          - 2.58
          - 3.01
          - 0.1
        s2:
          - 2.92
          - 2.67
          - 0.1
        s3:
          - 2.58
          - 2.33
          - 0.1
        s4:
          - 2.24
          - 2.67
          - 0.1
      select:
        faces:
          - sword
      short: 動かす
      verdict: ○ 腕を振り上げると剣も手に追従して上がる
    - move:
        guard:
          - 2.9
          - 3.02
          - 0
        tip:
          - 4.75
          - 3.12
          - 0
      select:
        faces:
          - sword
        verts:
          - socket
      short: 調整
      verdict: 刃の向きがずれた分だけソケットの回転を直す
  summary: ソケットは骨に付いた取り付け位置。骨が動けば、付けた物も追従して動く。
  verts:
    chest:
      - 0
      - 1.4
      - 0
    elbow:
      - 1.7
      - 1.95
      - 0
    hand:
      - 2.5
      - 2.6
      - 0
    head:
      - 0
      - 2.15
      - 0
    hip:
      - 0
      - 0
      - 0
    shoulder:
      - 0.95
      - 1.8
      - 0
    legL:
      - -0.85
      - -0.95
      - 0
    legR:
      - 0.85
      - -0.95
      - 0
    armL:
      - -1.35
      - 1
      - 0
  view: front
tips:
  - 取り付けに失敗したら、ソケット名の綴りがコードとメッシュで一致するか確かめる
  - 持たせ方がずれる場合は、物の原点とソケットの向きを分けて調整するとよい
  - 静止画だけで決めず、アニメーション再生中に追従と向きを確かめる
---

## 概要

**ソケット**は、スケルタルメッシュの**骨に付ける、取り付け位置**。武器を手に持たせる、帽子を頭に付けるときに使う。アニメーションで骨が動くと、ソケットに付けた物も、追従して動く。

## 基礎文法

| 要素 | 役割 |
| --- | --- |
| ソケット | 骨に付ける、取り付け位置 |
| Attach | ソケットへ取り付ける操作 |

## つまずきやすい点

- ソケットの名前を間違えると、取り付けに失敗する。綴りを確認する
- 持たせる物の原点の位置で、持ち方が変わる。見た目を確認して、調整する
- 名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```cpp
Weapon->AttachToComponent(GetMesh(), FAttachmentTransformRules::SnapToTargetNotIncludingScale, TEXT("hand_r_socket"));
```
