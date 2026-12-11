---
name: "MergeとSwitchの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "複数のジオメトリを1つにまとめるMerge、入力を切り替えるSwitch。"
operationSteps:
  - label: "まとめたいジオメトリを用意する"
    note: "複数のノードで、それぞれジオメトリを作る"
  - label: "Mergeでつなぎ合わせる"
    note: "複数の入力を、Mergeノードで、1つのジオメトリにまとめる"
  - label: "後続の処理を1回で行う"
    note: "まとめた結果に、まとめて処理をかける"
  - label: "Switchで入力を切り替える"
    note: "複数の入力から、どれを使うかを、番号で選ぶ"
  - label: "切り替えて比較する"
    note: "番号を変えて、結果を見比べる"
visual:
  kind: nodes
  question: MergeとSwitchは、複数の入力をどう扱い分ける?
  legend:
    - key: in
      label: 入力のパーツ
      tone: blue
      mark: 入
    - key: merged
      label: まとめた結果
      tone: green
      mark: 合
    - key: chosen
      label: 選ばれた入力
      tone: amber
      mark: 選
  nodes:
    - id: wall
      label: 壁
      col: 0
      inputs: []
      outputs:
        - geo
    - id: roof
      label: 屋根
      col: 0
      row: 1
      inputs: []
      outputs:
        - geo
    - id: merge
      label: Merge
      col: 1
      inputs:
        - a
        - b
      outputs:
        - geo
      tag: 全部入れる
    - id: verA
      label: 案A
      col: 2
      inputs: []
      outputs:
        - geo
    - id: verB
      label: 案B
      col: 2
      row: 1
      inputs: []
      outputs:
        - geo
    - id: switch
      label: Switch
      col: 3
      inputs:
        - '0'
        - '1'
      outputs:
        - geo
      tag: 番号で選ぶ
    - id: out
      label: 出力
      col: 4
      inputs:
        - geo
      outputs: []
  edges:
    - id: e1
      from: wall.geo
      to: merge.a
    - id: e2
      from: roof.geo
      to: merge.b
    - id: e3
      from: verA.geo
      to: switch.0
    - id: e4
      from: verB.geo
      to: switch.1
    - id: e5
      from: switch.geo
      to: out.geo
  steps:
    - short: パーツを用意
      verdict: ○ 壁と屋根を別ノードで作る
      show:
        - wall
        - roof
      state:
        wall: in
        roof: in
    - short: Merge
      verdict: ○ 2入力が1つのジオメトリになる。区別はここで消える
      show:
        - merge
      connect:
        - e1
        - e2
      state:
        merge: merged
      values:
        merge.geo: 壁+屋根
      flow:
        - e1
        - e2
    - short: まとめて処理
      verdict: ○ まとめた結果に後段の処理を1回かける
      focus:
        - merge
    - short: Switch
      verdict: ○ 番号0なら案Aだけが通る。案Bは使われない
      show:
        - verA
        - verB
        - switch
        - out
      connect:
        - e3
        - e4
        - e5
      state:
        verA: chosen
        switch: chosen
      values:
        switch.geo: 案A
      flow:
        - e3
        - e5
    - short: 切り替えて比較
      verdict: △ 番号を1に変えると案Bに替わる。範囲外は空になる
      state:
        verA: in
        verB: chosen
      values:
        switch.geo: 案B
      flow:
        - e4
        - e5
      focus:
        - switch
  summary: Mergeは全部を1つに、Switchは番号で1つだけを選ぶ。
tips:
  - Merge後も区別したいパーツには、先にグループや名前の属性を付けておく
  - Switchの番号は0から始まるので、範囲外で空になっていないか確かめる
  - 案の比較はSwitchで切り替えると、配線を変えずに見比べられる
---

## 概要

**Merge**は、複数のジオメトリを**1つにまとめる**ノード。**Switch**は、複数の入力のうち、**1つを番号で選ぶ**ノード。パーツを組み合わせたり、別のバージョンを比べたりするときに使う。

## 基礎文法

| ノード | 役割 |
| --- | --- |
| Merge | 複数の入力を、1つにまとめる |
| Switch | 入力を番号で切り替える |

## つまずきやすい点

- Mergeしたあとは、元の個別のパーツの区別がなくなる。区別したいときは、グループや名前の属性を付けておく
- Switchの番号は0から始まる。範囲外の番号だと、結果が空になる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
merge = geo.createNode("merge")
switch = geo.createNode("switch")
```
