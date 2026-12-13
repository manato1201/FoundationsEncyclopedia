---
name: ブーリアンモディファイアの基礎(Blender)
category: DCC
subcategory: Blender
summary: 2つの立体の重なりを使って、切り取る・合わせる・重なりだけ残す。穴あけや接合を手作業なしで行える。
operationSteps:
- label: 2つの立体を重ねる
  note: 切り取る側と、切り取られる側を重ねて置く
- label: Booleanを追加して相手を指定する
  note: モディファイアで、演算の相手オブジェクトを選ぶ
- label: Differenceで切り取る
  note: 重なった部分が、元の形から取り除かれる
- label: Unionに切り替えて比べる
  note: 2つの立体が1つに合わさった形になる
- label: Intersectも確認して採用を決める
  note: 重なった部分だけが残る形と見比べて選ぶ
visual:
  kind: grid
  question: 重なり1マスの2つの形は、演算ごとに何マス残る?
  legend:
  - key: a
    label: 形A
    tone: blue
    mark: A
  - key: b
    label: 形B
    tone: amber
    mark: B
  - key: ov
    label: 重なり
    tone: violet
    mark: 重
  - key: res
    label: 結果
    tone: green
    mark: 結
  - key: gone
    label: 消える
    tone: gray
    mark: ×
  rows:
  - 上
  - 中
  - 下
  cols:
  - '1'
  - '2'
  - '3'
  - '4'
  - '5'
  colLabel: 断面のマス(形Aと形Bは各6マス)
  steps:
  - short: 重ねる
    cells:
      1,0: a
      1,1: a
      1,2: a
      2,0: a
      2,1: a
      2,2: a
    verdict: 形Aは6マス。ここへ形Bを重ねる
  - short: 相手を指定
    cells:
      0,2: b
      0,3: b
      0,4: b
      1,3: b
      1,4: b
      1,2: ov
    verdict: 形Bも6マス。重なっているのは1マスだけ
  - short: Difference
    clear: true
    cells:
      1,0: res
      1,1: res
      2,0: res
      2,1: res
      2,2: res
      0,2: gone
      0,3: gone
      0,4: gone
      1,2: gone
      1,3: gone
      1,4: gone
    verdict: DifferenceはAから重なりを除くので、残るのは5マス
  - short: Union
    clear: true
    cells:
      1,0: res
      1,1: res
      1,2: res
      2,0: res
      2,1: res
      2,2: res
      0,2: res
      0,3: res
      0,4: res
      1,3: res
      1,4: res
    verdict: Unionは両方を合わせる。6+6-重なり1で11マスになる
  - short: Intersect
    clear: true
    cells:
      1,0: a
      1,1: a
      2,0: a
      2,1: a
      2,2: a
      0,2: b
      0,3: b
      0,4: b
      1,3: b
      1,4: b
      1,2: res
    verdict: ○ Intersectは重なりの1マスだけが残る。目的に合う演算を選ぶ
  summary: Differenceは切り取る、Unionは合わせる、Intersectは重なりだけ残す。
tips:
- 適用前は相手を動かして結果を調整できる。適用後は結果が固定される(相手自体は残る)
- 面同士が同一平面で重なると結果が不安定になりやすいので、少しずらして重ねる
- 適用する前に複製を残しておくと、演算をやり直せる
---

## 概要

**ブーリアンモディファイア**は、2つの立体の重なりを使って形を作る。穴あけ・窓の開口・部品の接合など、手作業では面倒な切り分けを演算で行える。適用前は相手の位置や大きさを動かして結果を調整できる。適用すると結果は固定されるが、相手のオブジェクト自体は残る。

## 仕組み

| 演算 | 結果 |
| --- | --- |
| Difference | 元の形から、相手と重なった部分を取り除く |
| Union | 2つの形を1つに合わせる |
| Intersect | 重なった部分だけを残す |

断面で数えると、6マスと6マスが1マス重なる場合、Differenceは5マス、Unionは11マス、Intersectは1マスになる。立体でも考え方は同じである。

## つまずきやすい点

- 閉じていない面や、自己交差した形では演算が失敗しやすい。相手と元の両方を閉じた立体にする
- 演算後の面は多角形になりやすい。必要なら後で辺を追加して整える
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. 大きな立方体と、それに刺さる円柱を用意する。
2. 立方体にBooleanモディファイアを追加し、相手に円柱を指定する。
3. Differenceで円柱の形の穴が開くことを確かめる。
4. UnionとIntersectに切り替え、結果の形の違いを比べる。
