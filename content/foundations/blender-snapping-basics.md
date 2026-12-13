---
name: スナップ(吸着)の基礎(Blender)
category: DCC
subcategory: Blender
summary: 移動中のオブジェクトや頂点を、相手の頂点・辺・面やグリッドへ吸着させる。目分量でなく、ぴったり合わせられる。
operationSteps:
- label: 動かす立方体を選ぶ
  note: オブジェクトモードで、移動させる側を選ぶ
- label: スナップを有効にする
  note: ヘッダーの磁石アイコンかShift+Tabで切り替える
- label: 吸着先の種類を選ぶ
  note: 頂点・辺・面・グリッドなどから、合わせたい対象を選ぶ
- label: 相手の頂点へ近づけて移動する
  note: Gキーで移動し、吸着した位置で確定する
- label: 接した面を確認する
  note: 隙間も重なりもないか、視点を変えて確かめる
visual:
  kind: mesh
  question: "頂点スナップで寄せると、2つの立方体はどう接する?"
  view: iso
  legend:
    - { key: target, label: "吸着先(左)", tone: blue, mark: "先" }
    - { key: moving, label: "動かす側(右)", tone: amber, mark: "動" }
  verts:
    aa: [0, 0, 0]
    ab: [1, 0, 0]
    ac: [1, 0, 1]
    ad: [0, 0, 1]
    ae: [0, 1, 0]
    af: [1, 1, 0]
    ag: [1, 1, 1]
    ah: [0, 1, 1]
    ba: [2.2, 0, 0]
    bb: [3.2, 0, 0]
    bc: [3.2, 0, 1]
    bd: [2.2, 0, 1]
    be: [2.2, 1, 0]
    bf: [3.2, 1, 0]
    bg: [3.2, 1, 1]
    bh: [2.2, 1, 1]
  faces:
    abottom: [aa, ab, ac, ad]
    atop: [ae, af, ag, ah]
    afront: [ad, ac, ag, ah]
    aback: [aa, ab, af, ae]
    aleft: [aa, ad, ah, ae]
    aright: [ab, ac, ag, af]
    bbottom: [ba, bb, bc, bd]
    btop: [be, bf, bg, bh]
    bfront: [bd, bc, bg, bh]
    bback: [ba, bb, bf, be]
    bleft: [ba, bd, bh, be]
    bright: [bb, bc, bg, bf]
  steps:
    - short: "選ぶ"
      state: { abottom: target, atop: target, afront: target, aback: target, aleft: target, aright: target, bbottom: moving, btop: moving, bfront: moving, bback: moving, bleft: moving, bright: moving }
      select: { faces: [bbottom, btop, bfront, bback, bleft, bright] }
      callout: { value: "隙間 1.2" }
      verdict: "青が吸着先、琥珀が動かす側。いまは隙間がある"
    - short: "有効化"
      select: { faces: [bbottom, btop, bfront, bback, bleft, bright] }
      verdict: "Shift+Tabでスナップを有効にする。まだ位置は変わらない"
    - short: "頂点を選ぶ"
      select: { verts: [ab, ac, af, ag] }
      verdict: "吸着先を頂点にすると、青い立方体の右の角が合わせ先になる"
    - short: "寄せる"
      move: { ba: [1, 0, 0], bb: [2, 0, 0], bc: [2, 0, 1], bd: [1, 0, 1], be: [1, 1, 0], bf: [2, 1, 0], bg: [2, 1, 1], bh: [1, 1, 1] }
      select: { faces: [aright, bleft] }
      callout: { value: "隙間 0" }
      verdict: "琥珀の左面が青の右面に重なり、面でぴったり接した"
    - short: "確認"
      select: { faces: [aright, bleft] }
      callout: { value: "12 面" }
      verdict: "○ 色の境目が接触面。隙間も重なりもないか視点を変えて確かめる"
  summary: "吸着先の種類を決めて近づけると、その要素にぴったり合う位置で止まる。"
tips:
- 吸着の基準点(中心・最も近い点など)で結果が変わるので、設定を確認してから動かす
- グリッドへの吸着は寸法をそろえる作業に、頂点への吸着は部品同士の接続に向く
- 一時的に吸着を切り替えたいときは、移動中のCtrlキーで反転できる場合がある
---

## 概要

**スナップ**は、移動・回転・拡大の最中に、対象を決めた要素へ**吸着**させる機能。部品同士を隙間なく接合したり、グリッドに沿って寸法をそろえたりする作業で、目分量の誤差をなくせる。

## 仕組み

| 吸着先 | 合わせる対象 |
| --- | --- |
| 頂点 | 相手の角の位置 |
| 辺 | 相手の辺の上 |
| 面 | 相手の面の上 |
| グリッド(増分) | 一定間隔の目盛り |

有効化はヘッダーの磁石アイコンかShift+Tab。吸着先の種類と、自分のどの点を基準にするかで結果が変わる。

## つまずきやすい点

- 吸着先が頂点のままだと、面に置きたいときに角へ引っ張られる。種類を作業ごとに切り替える
- 基準点の設定によっては、思った角ではなく中心が合う。結果がずれたら基準点を疑う
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. 立方体を2つ並べ、動かす側を選ぶ。
2. Shift+Tabでスナップを有効にし、吸着先を頂点にする。
3. Gキーで相手へ近づけ、角に吸着した位置でクリックして確定する。
4. 吸着先を面に変えて同じ移動を行い、止まる位置の違いを比べる。
