---
name: "Scatterの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "面や体積の上に、点をランダムに散らす。草や石を並べる土台になる。"
operationSteps:
  - label: "散らす対象を用意する"
    note: "地面など、点を置きたい面を用意する"
  - label: "Scatterノードをつなぐ"
    note: "対象のジオメトリを、Scatterノードの入力へつなぐ"
  - label: "点の数を決める"
    note: "Force Total Countなどで、散らす点の数を設定する"
  - label: "乱数の種を調整する"
    note: "シードを変えると、配置のパターンが変わる"
  - label: "点にコピーして使う"
    note: "できた点に、Copy to Pointsで、草などのオブジェクトを並べる"
visual:
  kind: grid
  question: シードを変えると、点の配置はどうなる?
  legend:
    - key: point
      label: 散らした点
      tone: blue
      mark: 点
    - key: copied
      label: 草をコピー済み
      tone: green
      mark: 草
  rows:
    - '1'
    - '2'
    - '3'
    - '4'
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
    - '6'
  rowLabel: 地面の奥行き
  colLabel: 地面の横
  steps:
    - short: 地面
      verdict: 地面の面を用意した。まだ点は0個
      callout:
        value: 0 点
    - short: 接続
      cells:
        0,1: point
        0,4: point
        1,2: point
        1,5: point
      focus:
        - 0,1
        - 0,4
        - 1,2
        - 1,5
      verdict: Scatterをつなぐと、面の上に点が現れる
    - short: 点の数
      cells:
        2,0: point
        2,3: point
        3,1: point
        3,4: point
        1,0: point
        2,5: point
        3,2: point
        0,3: point
      focus:
        - 2,0
        - 2,3
        - 3,1
        - 3,4
        - 1,0
        - 2,5
        - 3,2
        - 0,3
      verdict: Force Total Countで合計12点に決めた
      callout:
        value: 12 点
    - short: シード
      clear: true
      cells:
        0,0: point
        0,2: point
        1,4: point
        2,1: point
        2,4: point
        3,0: point
        3,3: point
        3,5: point
        1,1: point
        2,2: point
        0,5: point
        3,1: point
      focus:
        - 0,0
        - 0,2
        - 1,4
        - 2,1
      verdict: △ シードを変えると数は12点のまま、場所だけが変わる
      callout:
        value: 12 点
    - short: コピー
      cells:
        0,0: copied
        0,2: copied
        1,4: copied
        2,1: copied
        2,4: copied
        3,0: copied
        3,3: copied
        3,5: copied
        1,1: copied
        2,2: copied
        0,5: copied
        3,1: copied
      focus:
        - 0,0
        - 0,2
        - 1,4
        - 2,1
      verdict: ○ Copy to Pointsで12点すべてに草が並ぶ
  summary: 点の数とシードは別のつまみ。数を決めてから、シードで配置のパターンを選ぶ。
tips:
  - 点の数を増やす前に、草1つ分の重さと合わせて全体の負荷を見積もるとよい
  - 地面の面積が変わる作りでは、総数固定か密度指定かで偏り方が変わるので、意図に合う方を選ぶ
  - 気に入った配置はシード値をメモしておくと、後から同じ並びを再現できる
---

## 概要

**Scatter**は、面や体積の上に、**点をランダムに散らす**ノード。散らした点に、草・石・木などをコピーして並べると、自然な配置を作れる。

## 基礎文法

| 設定 | 意味 |
| --- | --- |
| 点の数 | 散らす点の合計 |
| シード | 乱数の種。値を変えると配置が変わる |
| 密度 | 面積あたりの点の多さ |

## つまずきやすい点

- 点の数が多いと、重くなる。必要な数にとどめる
- 面の大きさが違うと、密度が偏る場合がある。密度の設定を確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
grid = geo.createNode("grid")
scatter = geo.createNode("scatter")
scatter.setInput(0, grid)
```
