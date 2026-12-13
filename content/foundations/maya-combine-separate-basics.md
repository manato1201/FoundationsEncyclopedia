---
name: CombineとSeparateの基礎(Maya)
category: DCC
subcategory: Maya
summary: 複数のオブジェクトを1つにまとめたり、シェルごとに分け直したりする。部品の管理単位を切り替える操作。
operationSteps:
- label: 2つのオブジェクトを選ぶ
  note: まとめたい部品を、アウトライナーかビューポートで選ぶ
- label: Mesh > Combineを実行する
  note: 2つのシェルを持つ、1つのオブジェクトになる
- label: 1つの単位として扱う
  note: 移動や名前付けが、まとめて1回で済むことを確かめる
- label: Mesh > Separateを実行する
  note: シェルごとに、別々のオブジェクトへ分け直す
- label: 名前を整理する
  note: 分け直したオブジェクトに、分かりやすい名前を付ける
visual:
  kind: mesh
  question: "CombineとSeparateで、オブジェクトの数はどう変わる?"
  view: front
  legend:
    - { key: shella, label: "cubeAのシェル", tone: blue, mark: "A" }
    - { key: shellb, label: "sphereBのシェル", tone: amber, mark: "B" }
    - { key: combined, label: "1オブジェクトの中", tone: green, mark: "結" }
  verts:
    a: [0, 0, 0]
    b: [1, 0, 0]
    c: [1, 1, 0]
    d: [0, 1, 0]
    e: [2.15, 0, 0]
    f: [2.6, 0.12, 0]
    g: [2.88, 0.5, 0]
    h: [2.6, 0.88, 0]
    i: [2.15, 1, 0]
    j: [1.7, 0.88, 0]
    k: [1.42, 0.5, 0]
    l: [1.7, 0.12, 0]
  faces:
    cube: [a, b, c, d]
    sphere: [e, f, g, h, i, j, k, l]
  steps:
    - short: "2つ選ぶ"
      state: { cube: shella, sphere: shellb }
      select: { faces: [cube, sphere] }
      callout: { value: "2つ" }
      verdict: "四角のcubeAと丸いsphereB、オブジェクトは2つ"
    - short: "Combine"
      state: { cube: combined, sphere: combined }
      select: { faces: [cube, sphere] }
      callout: { value: "1つ・2シェル" }
      verdict: "色がそろって1オブジェクトに。形は2つのシェルとして残る"
    - short: "まとめて扱う"
      select: { faces: [cube, sphere] }
      verdict: "移動・表示切り替え・名前付けが、1つの単位で済む"
    - short: "Separate"
      state: { cube: shella, sphere: shellb }
      select: { faces: [cube, sphere] }
      callout: { value: "2つ" }
      verdict: "色が分かれてシェルごとに分け直され、オブジェクトは2つに戻る"
    - short: "名前を整理"
      select: { faces: [cube] }
      verdict: "○ まとめる・分けるはシェル単位。形そのものは変わらない"
  summary: "Combineはシェルを1オブジェクトに集め、Separateはシェルごとに分ける。"
tips:
- Combineしてもシェル同士の頂点は溶接されない。重なって見えても、Separateでは元のシェルごとに分かれる
- シェルが1つだけのオブジェクトは、Separateしても分かれない
- Separateの後は名前が自動で付くので、作業前に名前の付け方を決めておく
---

## 概要

**Combine**は複数のオブジェクトを、複数の**シェル**(つながった面の塊)を持つ1つのオブジェクトにまとめる。**Separate**はその逆で、シェルごとに別々のオブジェクトへ分け直す。部品をまとめて動かしたいときと、個別に扱いたいときで、管理単位を切り替えられる。

## 仕組み

| 操作 | 結果 |
| --- | --- |
| Mesh > Combine | 選んだオブジェクトが、シェルを複数持つ1つになる |
| Mesh > Separate | シェルごとに別々のオブジェクトになる |

形の頂点や面は増減しない。変わるのは、移動・名前・表示切り替えの単位である。階層でまとめたいだけなら、[アウトライナーの階層](/foundations/maya-outliner-hierarchy-basics)で親子にする方法もある。

## つまずきやすい点

- Combineすると、元のオブジェクトごとのピボットや名前は1つに集約される
- 面がつながっている部分は1シェルなので、思った単位で分かれないことがある
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. 立方体と球を離して作り、両方を選ぶ。
2. Mesh > Combineを実行し、アウトライナーで1つになったことを確かめる。
3. 移動して、両方が一緒についてくることを確認する。
4. Mesh > Separateを実行し、2つに分かれることを確かめる。
