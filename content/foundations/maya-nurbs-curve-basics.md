---
name: NURBSカーブの基礎(Maya)
category: DCC
subcategory: Maya
summary: 制御点(CV)で滑らかな曲線を定義する。軌道・断面・押し出しの元になる、面を持たない線のデータ。
operationSteps:
- label: CV Curve Toolを選んで次数を決める
  note: CreateメニューのCurve Toolsから選び、次数3に設定する
- label: 制御点を置いていく
  note: クリックでCVを置き、曲線の大まかな流れを作る
- label: 7つのCVで確定する
  note: 次数3でCVが7つなら、区間(スパン)は4つになる
- label: 曲線と制御点の関係を見る
  note: 曲線は両端のCVを通り、途中のCVは通らない
- label: CVを動かして形を整える
  note: CVを動かすと、近くの曲線が滑らかに追随する
visual:
  kind: graph
  question: 次数3でCVを7つ置くと、曲線はCVをどう通る?
  legend:
  - key: cv
    label: 制御点(CV)
    tone: amber
    mark: C
  - key: curve
    label: 曲線
    tone: blue
    mark: 曲
  nodes:
  - id: cv0
    label: CV0
    x: 5
    y: 70
    hidden: false
  - id: cv1
    label: CV1
    x: 20
    y: 45
    hidden: true
  - id: cv2
    label: CV2
    x: 35
    y: 25
    hidden: true
  - id: cv3
    label: CV3
    x: 50
    y: 15
    hidden: true
  - id: cv4
    label: CV4
    x: 65
    y: 25
    hidden: true
  - id: cv5
    label: CV5
    x: 80
    y: 45
    hidden: true
  - id: cv6
    label: CV6
    x: 95
    y: 70
    hidden: true
  - id: q1
    label: ·
    x: 20
    y: 56
    hidden: true
  - id: q2
    label: ·
    x: 35
    y: 40
    hidden: true
  - id: q3
    label: ·
    x: 50
    y: 33
    hidden: true
  - id: q4
    label: ·
    x: 65
    y: 40
    hidden: true
  - id: q5
    label: ·
    x: 80
    y: 56
    hidden: true
  edges:
  - id: c0
    from: cv0
    to: cv1
    hidden: true
  - id: c1
    from: cv1
    to: cv2
    hidden: true
  - id: c2
    from: cv2
    to: cv3
    hidden: true
  - id: c3
    from: cv3
    to: cv4
    hidden: true
  - id: c4
    from: cv4
    to: cv5
    hidden: true
  - id: c5
    from: cv5
    to: cv6
    hidden: true
  - id: s0
    from: cv0
    to: q1
    hidden: true
  - id: s1
    from: q1
    to: q2
    hidden: true
  - id: s2
    from: q2
    to: q3
    hidden: true
  - id: s3
    from: q3
    to: q4
    hidden: true
  - id: s4
    from: q4
    to: q5
    hidden: true
  - id: s5
    from: q5
    to: cv6
    hidden: true
  steps:
  - short: 次数を決める
    nodes:
      cv0: cv
    focus:
    - cv0
    verdict: 次数3のCVカーブを始める。最初のCVを置いた
  - short: CVを置く
    nodes:
      cv1: cv
      cv2: cv
      cv3: cv
    edges:
      c0: cv
      c1: cv
      c2: cv
    verdict: CVを置くたび、制御点を結ぶ折れ線が伸びる
  - short: 7つで確定
    nodes:
      cv4: cv
      cv5: cv
      cv6: cv
    edges:
      c3: cv
      c4: cv
      c5: cv
    verdict: CVは7つ。次数3なので、区間(スパン)は7-3で4つになる
  - short: 関係を見る
    nodes:
      q1: curve
      q2: curve
      q3: curve
      q4: curve
      q5: curve
    edges:
      s0: curve
      s1: curve
      s2: curve
      s3: curve
      s4: curve
      s5: curve
    verdict: 曲線は両端のCV0とCV6を通るが、途中のCVの内側を滑らかに通る
  - short: 形を整える
    focus:
    - cv3
    notes:
      cv3: 動かす
    verdict: ○ CV3を動かすと、山の頂点付近の曲線が追随して形が変わる
  summary: CVの数=次数+スパン。曲線はCVに引っ張られて決まり、途中のCVは通らない。
tips:
- 曲線を点の上へ正確に通したいときは、CVではなく通過点を置く方式と使い分ける
- 細部を作りたい部分は、スパンやCVを増やしてから形を整える
- カーブ自体は面を持たないので、押し出しや回転で面に変換して使う
---

## 概要

**NURBSカーブ**は、**制御点(CV)**の位置から滑らかな曲線を計算するデータ。面を持たない線であり、[モーションパス](/foundations/maya-motion-path-basics)の軌道や、押し出し・回転で面を作る元になる。次数が上がると1区間の形の自由度とCVの影響範囲は広がるが、滑らかさは結び目(ノット)の重なり方でも変わる。

## 仕組み

| 項目 | 意味 |
| --- | --- |
| 次数 | 曲線の滑らかさ。3次がよく使われる |
| CV(制御点) | 曲線を引っ張る点。Mayaの通常の開いたカーブでは両端を通り、途中のCVは一般に曲線上にない |
| スパン | 曲線の区間。CVの数=次数+スパン |

上の例では次数3・CV7つでスパンが4つになる。CVを動かすと、その近くの曲線だけが滑らかに追随する。

## つまずきやすい点

- CVを曲線上の点だと思って置くと、形が内側に寄って小さくなる
- 履歴が残ったカーブは、元の操作を変えると形が変わることがある
- 操作の名前や場所は、バージョンによって異なる場合がある

## 操作例

1. CreateメニューからCV Curve Toolを選び、次数を3に設定する。
2. クリックでCVを7つ置き、Enterで確定する。
3. CVを選んで動かし、曲線の追随の仕方を確かめる。
4. スパンを増やして、細かい形が作れることを確認する。
