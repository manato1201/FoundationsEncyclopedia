---
name: Mayaでのジョイント作成とバインド
category: DCC
subcategory: Maya
masteryBadge: next
summary: メッシュを骨(ジョイント)に追従させるための基本手順。リギングの最初の一歩。
operationSteps:
  - label: ジョイントチェーンを作成
    menuPath: Skeleton > Create Joints
    note: クリックした位置に親子関係を持つジョイントが連続して作られる
  - label: ジョイント名・階層を整理
    note: root/spine/armのように命名規則を統一しておくと後工程のスクリプト化がしやすい
  - label: メッシュをスキンバインド
    menuPath: Skin > Bind Skin
    note: バインド後はジョイントを動かすとメッシュが追従するようになる
  - label: スキンウェイトを調整
    menuPath: Skin > Paint Skin Weights
    note: 関節部分の不自然な変形(キャンディラッパー等)をここで補正する
visual:
  kind: mesh
  question: ジョイントを曲げると、メッシュはどう追う?
  view: front
  legend:
    - key: bound
      label: バインド済み
      tone: green
      mark: 結
    - key: fix
      label: 補正中
      tone: amber
      mark: 直
  verts:
    s0:
      - 0
      - 0
      - 0
    s1:
      - 0
      - 1
      - 0
    e0:
      - 2
      - 0
      - 0
    e1:
      - 2
      - 1
      - 0
    w0:
      - 4
      - 0
      - 0
    w1:
      - 4
      - 1
      - 0
    r:
      - 0
      - 0.5
      - 0
    el:
      - 2
      - 0.5
      - 0
    wr:
      - 4
      - 0.5
      - 0
  faces:
    upper:
      - s0
      - e0
      - e1
      - s1
    fore:
      - e0
      - w0
      - w1
      - e1
  steps:
    - short: ジョイント作成
      select:
        verts:
          - r
          - el
          - wr
      verdict: root→肘→手首と、親子関係のジョイントを並べる
    - short: 名前と階層
      select:
        verts:
          - r
      verdict: root/spine/armのように命名を統一し、階層を整理する
    - short: スキンバインド
      state:
        upper: bound
        fore: bound
      move:
        w0:
          - 3.4
          - -1.2
          - 0
        w1:
          - 4.2
          - -0.6
          - 0
        wr:
          - 3.8
          - -0.9
          - 0
      select:
        verts:
          - el
      verdict: ○ 肘を曲げると、前腕のメッシュがジョイントに追従する
    - short: ウェイト調整
      state:
        fore: fix
      move:
        w0:
          - 3.6
          - -1
          - 0
        w1:
          - 4.3
          - -0.5
          - 0
      verdict: ○ 関節の潰れをウェイトのペイントで補正する
  summary: ジョイント作成、命名と階層、バインド、ウェイト調整の順で、メッシュが骨に追従するようになる。
tips:
  - 重複頂点を整理すると変形の破綻を、法線を整えると陰影の乱れを防げる
  - ジョイントの回転軸の向きをそろえて作ると、IK/FKの動きが直感に合う
  - ウェイトは関節を実際に動かしながら調整し、可動域で確かめるとよい
---

## 概要

リギングは、キャラクターモデルに「動かせる骨組み(ジョイント)」を仕込み、メッシュがその骨組みに追従して変形するようにする工程。ジョイントの作成からスキンバインド、ウェイト調整までが基本の流れになる。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- ジョイントの回転軸(ローカル軸)の向きを揃えずに作成すると、後でアニメーションをつける際にIK/FKの挙動が直感に反することがある
- スキンバインド前に多重頂点(重複頂点)を整理しておかないとバインド後の変形が破綻しやすく、法線が乱れていると陰影が不自然になる
- スキンウェイトのペイントは「関節を実際に動かしながら」調整しないと、静止ポーズでは問題なく見えても可動域で破綻に気づけない
