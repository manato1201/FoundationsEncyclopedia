---
name: "ペアレント(親子付け)の基礎(Blender)"
category: DCC
subcategory: "Blender"
summary: "オブジェクトに親子関係を付けて、親を動かすと子もついてくるようにする。選ぶ順序(最後に親)が重要。"
claim: "親を動かすと子がついてくる。子を先に選び、親を最後に選んで、Ctrl+Pで付ける。"
operationSteps:
  - label: "子にするオブジェクトを選ぶ"
    note: "親子にしたいオブジェクトを選ぶ。複数でもよい"
  - label: "最後に親を選ぶ"
    note: "Shiftを押しながら、親にしたいオブジェクトを、最後にクリックする(最後に選んだものが、アクティブになる)"
  - label: "Ctrl+Pで親子付けする"
    note: "マウスを3Dビューポートに置いて Ctrl+P を押し、メニューから「Object」を選ぶ"
  - label: "親を動かして確認する"
    note: "親を移動・回転・拡大すると、子が同じようについてくる。子は、単独でも動かせる"
  - label: "解除するときはAlt+P"
    note: "子を選んで Alt+P。「Clear and Keep Transformation」なら、いまの見た目の位置を保ったまま解除できる"
quiz:
  - question: "Ctrl+P で親子付けするとき、親にしたいオブジェクトは、いつ選ぶか"
    choices:
      - "最初に選ぶ"
      - "最後に選ぶ(アクティブにする)"
      - "選ばなくてよい"
    answer: 1
    explanation: "アクティブな(最後に選んだ)オブジェクトが親になる。子を先に選んでから、親を最後に選ぶ。"
visual:
  kind: tree
  mode: tree
  question: 車体を動かすと、タイヤの位置の数値はどうなる?
  valueLabel: 位置の数値
  legend:
    - key: parent
      label: 親
      tone: violet
      mark: 親
    - key: child
      label: 子
      tone: cyan
      mark: 子
  items:
    - id: body
      label: 車体
      note: 親にしたい
    - id: wheelF
      label: 前タイヤ
      note: 子にしたい
    - id: wheelR
      label: 後タイヤ
      note: 子にしたい
  steps:
    - short: 子を選ぶ
      state:
        wheelF: child
        wheelR: child
      values:
        wheelF: X=1.2
        wheelR: X=-1.2
      focus:
        - wheelF
        - wheelR
      verdict: 先に子にするタイヤ2つを選ぶ。まだ親子関係はない
    - short: 親を最後に選ぶ
      state:
        body: parent
      focus:
        - body
      verdict: Shiftを押しながら車体を最後にクリックする。最後に選んだものがアクティブ=親になる
    - short: Ctrl+P
      parent:
        wheelF: body
        wheelR: body
      focus:
        - body
      verdict: Ctrl+PでObjectを選ぶと、タイヤが車体の下に入れ子になる。見た目の位置は変わらない
    - short: 親を動かす
      values:
        body: X=0→3
        wheelF: X=1.2のまま
        wheelR: X=-1.2のまま
      run:
        - body
      verdict: ○ 車体をX=3へ動かすとタイヤもついてくる。子の数値は親からの相対値なので変わらない
    - short: Alt+Pで解除
      parent:
        wheelF: null
        wheelR: null
      focus:
        - wheelF
      verdict: 解除はAlt+P。Clear and Keep Transformationなら見た目の位置を保ったまま外せる
  summary: 子を先に、親を最後に選んでCtrl+P。子の数値は親からの相対値になる。
tips:
  - 親子が逆になったら、選ぶ順序を疑う。最後に選んだものが親と覚える
  - 親を消す前にAlt+Pで見た目を保って解除し、子の位置が飛ぶのを防ぐ
  - 親に非一様なスケールがあると、回転と組み合わさって子が歪むことがあるので、事前に適用を検討する
---

## 概要

**ペアレント**(親子付け)は、オブジェクトどうしに上下の関係を作る機能。子は、親の移動・回転・拡大に連動する。たとえば、車体を親、タイヤを子にすれば、車体を動かすだけでタイヤもついてくる。キャラクターの装備を手の骨に付ける([リギングの基礎](/foundations/blender-rigging-basics)など)といった、さまざまな場面の土台になる。

## 基礎文法

| 操作 | 方法 |
| --- | --- |
| 親子付け | 子を選ぶ → 親を最後に選ぶ → Ctrl+P → Object |
| 解除 | 子を選ぶ → Alt+P → Clear Parent など |
| 階層の確認 | アウトライナーで、親の下に子が入れ子で表示される |

- Ctrl+Pのメニューには、「Object」「Object (Keep Transform)」「Object (Without Inverse)」などの選択肢がある
- 親子付けしたときに、子の見た目の位置が変わらないよう、「親の逆行列」が子に保存される
- 親子の階層は、アウトライナーのドラッグでも作れる

## つまずきやすい点

- 選ぶ順序を逆にすると、親子が逆になる。「最後に選んだものが親」と覚える
- 子の位置の数値(N パネルの Location)は、親からの相対値になる。親を移動しても、子の数値は変わらないが、見た目の位置は動く
- 親にスケールがかかっていると、子の見た目が歪むことがある。事前に、[トランスフォームの適用](/foundations/blender-apply-transform-basics)を検討する
- 親を削除すると、子は、親の位置の影響が消えて、見た目の位置が飛ぶことがある。削除の前に、Alt+Pで「Clear and Keep Transformation」を使う

## 実装例(コード)

```python
import bpy

child = bpy.data.objects["Wheel"]
parent = bpy.data.objects["Body"]

child.parent = parent
# 見た目の位置を保つため、親の逆行列を子に記録する
child.matrix_parent_inverse = parent.matrix_world.inverted()
```
