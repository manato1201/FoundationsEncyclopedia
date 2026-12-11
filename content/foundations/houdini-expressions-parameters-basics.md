---
name: "パラメーターの式と参照の基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "数値の代わりに式を書いたり、ほかのパラメーターを参照したりして、値を連動させる。"
operationSteps:
  - label: "固定の値を式に置き換える"
    note: "パラメーターに、数値の代わりに、式を入力する"
  - label: "時間などの変数を使う"
    note: "フレーム番号($F)などを使って、時間で変わる値にする"
  - label: "別のパラメーターを参照する"
    note: "`ch()` で、ほかのノードの値を読み込む"
  - label: "1つの値で複数を動かす"
    note: "操作用のノードを作り、そこから、ほかのノードを動かす"
  - label: "式の結果を確認する"
    note: "値が、意図どおりに変わるかを確かめる"
visual:
  kind: timeline
  question: sizeに $F*0.1 と書くと、箱の大きさはどう変わる?
  duration: 48
  unit: フレーム
  tick: 12
  tracks:
    - id: size
      label: box sizex
      curve: true
      range:
        - 0
        - 5
      tone: blue
    - id: ctrl
      label: ctrl/size
      curve: true
      range:
        - 0
        - 5
      tone: amber
  steps:
    - short: 式に置き換え
      verdict: ○ 固定値の代わりに $F*0.1 と書く。F=24で2.4になる
      keys:
        size:
          - t: 0
            v: 0
          - t: 24
            v: 2.4
          - t: 48
            v: 4.8
      playhead: 24
    - short: $Fを使う
      verdict: ○ フレームが進むほど値が増え、箱が育っていく
      playhead: 48
    - short: ch()で参照
      verdict: ○ ch("../ctrl/size")で別のパラメーターの値を読む
      keys:
        ctrl:
          - t: 0
            v: 1
          - t: 24
            v: 1
          - t: 48
            v: 3
      playhead: 24
      focus:
        - ctrl
    - short: 1値で複数を動かす
      verdict: ○ ctrlを3に上げると、参照する側も一緒に3へ動く
      keys:
        size:
          - t: 0
            v: 1
          - t: 24
            v: 1
          - t: 48
            v: 3
      playhead: 48
      focus:
        - size
        - ctrl
    - short: 結果を確認
      verdict: ○ 再生して、意図した速さと大きさで変わるか確かめる
      playhead: 0
  summary: 式は時間で値を変え、ch()参照は1つのコントロールで複数ノードを連動させる。
tips:
  - 参照パスは相対パスで書くと、ノードをまとめて移動しても壊れにくい
  - 式が増えたら、名前の分かりやすいコントロール用ノードに集約するとよい
  - 値が変わらない場合は、式の結果と参照先のパスが合っているか順に確かめる
---

## 概要

Houdiniでは、パラメーターに**式**を書ける。たとえば、フレーム番号 `$F` を使うと、時間で値が変わる。`ch("../ctrl/size")` のように、**ほかのパラメーターを参照**すると、1つの値で、複数のノードを連動させられる。

## 基礎文法

| 書き方 | 意味 |
| --- | --- |
| `$F` | 現在のフレーム番号 |
| `ch("パス")` | 別のパラメーターの値を読む |
| `sin($F)` | 数学の関数も使える |

## つまずきやすい点

- 参照のパスが正しくないと、エラーになる。相対パス(`../`)で書くと、ノードを移動しても壊れにくい
- 式が複雑になるほど、読み解きにくい。分かりやすい名前のコントロールにまとめる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

parm = hou.parm("/obj/geo1/box1/sizex")
parm.setExpression("$F * 0.1")  # フレームに応じて大きくする
```
