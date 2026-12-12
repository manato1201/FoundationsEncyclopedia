---
name: "リファレンスエディタの基礎(Maya)"
category: DCC
subcategory: "Maya"
summary: "別のファイルを参照として読み込み、元のファイルを直して保存後、参照側でリロード(または開き直し)をすると反映される。"
operationSteps:
  - label: "参照したいファイルを決める"
    note: "キャラクターや背景など、共有する素材を、別のファイルとして用意する"
  - label: "リファレンスとして読み込む"
    note: "リファレンスエディタから、ファイルを参照として読み込む"
  - label: "シーンの中で使う"
    note: "参照した素材を、配置してアニメーションなどを行う"
  - label: "元のファイルを修正する"
    note: "素材を直して保存した後、参照側でリロード(または開き直し)をすると反映される"
  - label: "必要に応じて更新・解除する"
    note: "更新(リロード)で最新にし、不要なら参照を外す"
visual:
  kind: sequence
  question: 元のファイルを直すと、どこへ反映される?
  legend:
    - key: ref
      label: 参照中
      tone: blue
      mark: 参
    - key: new
      label: 最新
      tone: green
      mark: 新
  actors:
    - id: rig
      label: rig.ma(元)
    - id: sceneA
      label: シーンA
    - id: sceneB
      label: シーンB
  messages:
    - id: loadA
      from: rig
      to: sceneA
      label: 参照として読み込む
      note: 'namespace: rig'
      key: ref
    - id: loadB
      from: rig
      to: sceneB
      label: 参照として読み込む
      note: 'シーンBも参照済み'
      key: ref
    - id: useA
      from: sceneA
      to: sceneA
      label: 配置してアニメーション
    - id: fix
      from: rig
      to: rig
      label: 素材を修正して保存
      key: new
    - id: updA
      from: rig
      to: sceneA
      label: リロードで更新が反映される
      key: new
    - id: updB
      from: rig
      to: sceneB
      label: リロードで別のシーンにも反映
      key: new
  steps:
    - short: 素材を用意
      state:
        rig: new
      verdict: 共有するキャラクターをrig.maとして別ファイルに用意する
    - short: 参照で読み込む
      send:
        - loadA
        - loadB
      state:
        sceneA: ref
        sceneB: ref
      verdict: ○ シーンA・Bともコピーでなく参照なので、元との関係が残る
    - short: シーンで使う
      send:
        - useA
      verdict: シーンA側では配置とアニメーションを行う
    - short: 元を修正
      send:
        - fix
      verdict: rig.maを直して保存する
    - short: 更新・解除
      send:
        - updA
        - updB
      state:
        sceneA: new
        sceneB: new
      verdict: ○ リロードで両シーンが最新になり、不要なら参照を外す
  summary: リファレンスは元ファイルとの関係を保ち、保存後にリロード(または開き直し)した参照シーンへ修正が反映される。
tips:
  - 参照先の置き場所はプロジェクトで決めて固定し、移動させないとよい
  - インポートとの違いは元との関係が残るかどうかで選ぶとよい
  - 読み込めなくなったら、まず参照ファイルの場所が移っていないか確かめるとよい
---

## 概要

**リファレンス**は、別のファイルを、そのシーンの中へ**参照として読み込む**機能。元のファイルを直して保存した後、参照側でリロード(または開き直し)をすると、参照しているシーンに反映される。開いているシーンへ保存だけで自動反映されるわけではない。共有の素材を、複数のシーンで使い回すときに便利。

## 基礎文法

| 方法 | 特徴 |
| --- | --- |
| インポート | ファイルの内容を、シーンにコピーして取り込む(元との関係は切れる) |
| リファレンス | 元のファイルとの関係を保つ(保存後、リロードや開き直しで更新が反映される) |

## つまずきやすい点

- 参照したファイルの場所が移動すると、読み込めなくなる。ファイルの置き場所を、プロジェクトで決めておく
- 参照先のオブジェクトを、シーン側で直接編集する範囲には、制限がある
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import maya.cmds as cmds

cmds.file("rig.ma", reference=True, namespace="rig")  # 参照として読み込む
```
