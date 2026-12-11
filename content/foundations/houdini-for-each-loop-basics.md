---
name: "For-Eachループの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "同じ処理を、パーツごとや点ごとに繰り返す。ばらばらの処理を、まとめて作れる。"
operationSteps:
  - label: "繰り返したい処理を決める"
    note: "各パーツに対して行う処理を決める"
  - label: "ループの範囲を作る"
    note: "For-Eachの開始と終了のノードで、繰り返す範囲を囲む"
  - label: "何ごとに繰り返すかを決める"
    note: "点・プリミティブ・名前のグループなど、単位を選ぶ"
  - label: "ループの中に処理を置く"
    note: "開始と終了の間に、ノードをつないで、処理を作る"
  - label: "結果を確認する"
    note: "各パーツに、同じ処理が適用されたかを確認する"
visual:
  kind: grid
  question: ピースごとの繰り返しで、8個のパーツはどう処理される?
  legend:
    - key: wait
      label: 未処理
      tone: gray
      mark: 待
    - key: doing
      label: 処理中
      tone: amber
      mark: 中
    - key: done
      label: 処理済み
      tone: green
      mark: 済
  rows:
    - 段1
    - 段2
  cols:
    - p0
    - p1
    - p2
    - p3
  steps:
    - short: 処理を決める
      verdict: ○ 各ピースを少し回す、という同じ処理を決める
      cells:
        0,0: wait
        0,1: wait
        0,2: wait
        0,3: wait
        1,0: wait
        1,1: wait
        1,2: wait
        1,3: wait
      values:
        0,0: p0
        0,1: p1
        0,2: p2
        0,3: p3
        1,0: p4
        1,1: p5
        1,2: p6
        1,3: p7
    - short: 範囲を作る
      verdict: ○ For-Each開始と終了で、繰り返す範囲を囲む
      focus:
        - 0,0
    - short: 単位を決める
      verdict: ○ 名前ごとのピース単位で回す。8ピースなら8回
      cells:
        0,0: doing
      focus:
        - 0,0
    - short: 中身を置く
      verdict: ○ 1回ごとに1ピースだけ処理され、済みが増えていく
      cells:
        0,0: done
        0,1: done
        0,2: done
        0,3: doing
      focus:
        - 0,3
    - short: 結果を確認
      verdict: ○ 全8ピースに同じ処理が行き渡ったか確かめる
      cells:
        0,3: done
        1,0: done
        1,1: done
        1,2: done
        1,3: done
  summary: For-Eachは開始と終了で囲んだ処理を、選んだ単位ごとに繰り返す。
tips:
  - 繰り返し回数が多い場合は、ピース単位など粗い単位で回せないか確かめる
  - ループの外へ値を渡す方法を確認してから中身を作ると、手戻りが少ない
  - 1ピースだけ処理結果を見てから全体を回すと、間違いの発見が早い
---

## 概要

**For-Eachループ**は、ジオメトリの**パーツごとに、同じ処理を繰り返す**仕組み。パーツごとに違う値で変形する、個別に配置する、といった処理を、1つのネットワークで作れる。

## 基礎文法

| 繰り返しの単位 | 例 |
| --- | --- |
| ピース | 名前や番号で分けたパーツごと |
| 点 | 1つ1つの点ごと |

## つまずきやすい点

- 繰り返しの数が多いと、処理が重くなる。必要な単位で行う
- ループの中と外で、値の受け渡しの方法が決まっている。使い方を確認する
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```text
# ネットワークの流れ
入力 → For-Each開始 → 処理のノード → For-Each終了 → 出力
```
