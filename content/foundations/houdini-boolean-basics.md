---
name: "Boolean SOPの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "2つの立体を、合体・切り抜き・重なりだけの3通りに組み合わせる。穴あけや接合部作りに使う。"
operationSteps:
  - label: "2つの立体を用意する"
    note: "A側の立体と、B側の立体(切り抜く形など)を用意する"
  - label: "Booleanノードへつなぐ"
    note: "AとBを、それぞれの入力へつなぐ。順番で結果が変わる"
  - label: "演算の種類を選ぶ"
    note: "Union・Subtract・Intersectから選ぶ"
  - label: "AとBを入れ替えて確かめる"
    note: "SubtractはAからBを引くので、入れ替えると結果が逆になる"
  - label: "結果の面を確認する"
    note: "交差した場所に新しい辺ができているか、閉じた立体かを見る"
visual:
  kind: compare
  question: "同じ2つの立体でも、演算で何が残る?"
  columns:
    - { id: union, label: "Union", tag: "合体", tone: blue, units: { count: 6, cols: 3, label: "AとBの範囲" } }
    - { id: sub, label: "Subtract", tag: "A-B", tone: amber, units: { count: 6, cols: 3, label: "AとBの範囲" } }
    - { id: inter, label: "Intersect", tag: "重なり", tone: green, units: { count: 6, cols: 3, label: "AとBの範囲" } }
  steps:
    - short: "2つ用意"
      cells:
        union: { lit: 6, order: all, text: "AとBの範囲6" }
        sub: { lit: 6, order: all, text: "AとBの範囲6" }
        inter: { lit: 6, order: all, text: "AとBの範囲6" }
      verdict: "図では6マスのうち重なりが2マス。演算で残る範囲が変わる"
    - short: "つなぐ"
      cells:
        union: { lit: 6, order: all, text: "A入力とB入力へ" }
        sub: { lit: 6, order: all, text: "A入力とB入力へ" }
        inter: { lit: 6, order: all, text: "A入力とB入力へ" }
      verdict: "Subtractは順番が意味を持つ。どちらがAか先に決める"
    - short: "演算を選ぶ"
      cells:
        union: { lit: 6, order: all, mark: good, text: "全部が残る" }
        sub: { lit: 2, order: row, mark: good, text: "Aのうち重ならない分" }
        inter: { lit: 2, order: diagonal, mark: good, text: "重なった分だけ" }
      verdict: "Unionは6、SubtractとIntersectは2ずつ。残る場所は互いに違う"
    - short: "入れ替え"
      cells:
        union: { lit: 6, order: all, text: "入れ替えても同じ" }
        sub: { lit: 2, order: row, mark: fair, text: "B側の残りに変わる" }
        inter: { lit: 2, order: diagonal, text: "入れ替えても同じ" }
      verdict: "△ SubtractだけはAとBの入れ替えで結果が変わる"
    - short: "確認"
      cells:
        union: { lit: 6, order: all, mark: good, text: "接合部が1つに" }
        sub: { lit: 2, order: row, mark: good, text: "穴の形が残る" }
        inter: { lit: 2, order: diagonal, mark: good, text: "共通部分が残る" }
      verdict: "○ 穴あけはSubtract、重なりの抽出はIntersectと使い分ける"
  summary: "Unionは合体、SubtractはAからBを切り抜き、Intersectは重なりだけ。Subtractは入力順が結論を決める。"
tips:
  - "穴が開かないときは、AとBの入力順と演算の種類を先に確かめる"
  - "面が開いた立体同士では結果が崩れやすいので、閉じた立体か先に見る"
  - "切り抜く形は少し大きめに作ると、境目の面が残る事故を避けやすい"
---

## 概要

**Boolean SOP**は、2つの立体の重なり方から新しい形を作るノード。壁に窓の穴を開ける、2つの部品を1つに合体させる、重なった部分だけを取り出す、といった処理に使う。

## 仕組み

| 演算 | 残るもの | 例 |
| --- | --- | --- |
| Union | AとBの全部 | 部品同士の合体 |
| Subtract | AからBと重なる部分を除いたもの | 穴あけ・切り抜き |
| Intersect | AとBが重なる部分だけ | 当たり範囲の抽出 |

交差した場所では面が切り直され、新しい辺が生まれる。単に2つの形を重ねて表示するのとは違い、結果は1つのジオメトリになる。

## つまずきやすい点

- Subtractは「A − B」なので、入力を入れ替えると残る側が逆になる
- 開いた面(厚みのない板など)では、内側と外側が決まらず結果が崩れることがある。閉じた立体で使うのが基本
- 面同士がぴったり重なる配置は判定が不安定になりやすい。切り抜く形を少し貫通させると安定する

## 操作例

1. 箱(Box)をA側、円柱(Cylinder)をB側として用意する
2. Boolean SOPを作り、箱と円柱をそれぞれの入力へつなぐ
3. 演算をSubtractにすると、箱に円柱形の穴が開く
4. 演算をIntersectに変えると、箱と円柱が重なった部分だけが残る
