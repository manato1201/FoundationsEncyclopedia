---
name: SOPとDOPの役割(Houdini)
category: DCC
subcategory: Houdini
summary: SOPは形を作る・加工する場、DOPは物理シミュレーションを動かす場。役割を分けて考える。
operationSteps:
  - label: SOPで形を作る
    note: ジオメトリ(点・面など)を作ったり、加工したりする。静止した形が対象
  - label: シミュレーションの対象を決める
    note: SOPで作った形を、物理シミュレーションの入力として渡す
  - label: DOPでシミュレーションを動かす
    note: 重力や衝突などのルールを設定して、時間とともに変化する動きを計算する
  - label: 結果をSOPへ取り込む
    note: シミュレーションの結果(動いたあとの形)を、SOP側のジオメトリとして取り出す
  - label: SOPで仕上げる
    note: 取り出した結果を、さらに加工したり、出力したりする
visual:
  kind: zones
  question: 形はSOPとDOPの間を、どう行き来する?
  legend:
    - key: shape
      label: 静止した形
      tone: blue
      mark: 形
    - key: sim
      label: シミュレーション中
      tone: amber
      mark: 動
    - key: done
      label: 仕上げ済み
      tone: green
      mark: 完
  zones:
    - id: sop
      label: SOP
      note: 形を作る・加工する
    - id: dop
      label: DOP
      note: 重力・衝突を計算
    - id: finish
      label: SOP(仕上げ)
      note: 加工・出力
  items:
    - id: geo
      label: ジオメトリ
  steps:
    - short: 形を作る
      place:
        geo: sop
      state:
        geo: shape
      zoneFocus:
        - sop
      verdict: SOPで静止した形を作る
    - short: 対象を決める
      highlight:
        - geo
      zoneFocus:
        - sop
        - dop
      verdict: 形をシミュレーションの入力として渡す設定をする
    - short: 動かす
      place:
        geo: dop
      state:
        geo: sim
      highlight:
        - geo
      zoneFocus:
        - dop
      verdict: DOPで重力と衝突を、時間ごとに計算する
    - short: 取り込む
      place:
        geo: finish
      state:
        geo: shape
      highlight:
        - geo
      zoneFocus:
        - finish
      verdict: 動いたあとの形を、SOP側へ取り出す
    - short: 仕上げる
      state:
        geo: done
      highlight:
        - geo
      verdict: ○ SOPで加工して出力する。形作りと物理は役割分担
  summary: SOPで作る→DOPで動かす→SOPで仕上げる、が基本の往復。
tips:
  - シミュレーション結果はキャッシュに保存し、再生のたびに再計算しないようにするとよい
  - DOPへ渡す前に、形の大きさと単位が想定通りかSOP側で確かめる
  - 巻き戻すと再計算される場合があるので、確認は先頭フレームから再生して行う
---

## 概要

Houdiniでは、作業の場(**コンテキスト**)が役割ごとに分かれている。**SOP**(Surface Operators)は、ジオメトリを作る・加工する場。**DOP**(Dynamics Operators)は、物理シミュレーションを動かす場。形を作ってからシミュレーションにかけ、結果を再びSOPで仕上げる、という流れがよく使われる。

## 基礎文法

| コンテキスト | 役割                                       |
| ------------ | ------------------------------------------ |
| SOP          | ジオメトリの作成・加工                     |
| DOP          | 物理シミュレーション(重力・衝突・流体など) |
| OBJ          | シーン内のオブジェクトの管理               |

## つまずきやすい点

- DOPは、時間とともに状態が変わる計算を行う。再生位置を巻き戻すと、結果が再計算される場合がある
- シミュレーションは重くなりやすい。キャッシュ(結果の保存)を使って、再計算を避ける
- SOPで作った形が、そのままDOPに入るわけではない。入力として取り込む設定が必要

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo", "my_geo")        # オブジェクトの中にジオメトリを作る
box = geo.createNode("box")                                # SOPのノードを作る
```
