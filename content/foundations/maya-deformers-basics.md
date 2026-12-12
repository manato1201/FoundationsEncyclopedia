---
name: デフォーマの基礎
category: DCC
subcategory: Maya
summary: メッシュの形状を、モデリングの手作業以外の方法で変形させる仕組みの総称。
operationSteps:
  - label: "変形させたいオブジェクトを選ぶ"
    note: "メッシュを選択する"
  - label: "デフォーマを追加する"
    note: "ベンド・ツイスト・ラティスなどから、目的に合うものを選ぶ"
  - label: "ハンドルやパラメーターを調整する"
    note: "変形の量や、軸を調整する"
  - label: "履歴での順序を確認する"
    note: "デフォーマは、履歴の順序で、結果が変わる"
  - label: "アニメーションする"
    note: "パラメーターにキーを打って、動かす"
visual:
  kind: mesh
  question: ベンドの角度を上げると、板の形はどうなる?
  view: front
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 2
      - 0
      - 0
    c:
      - 4
      - 0
      - 0
    d:
      - 6
      - 0
      - 0
    e:
      - 0
      - 2
      - 0
    f:
      - 2
      - 2
      - 0
    g:
      - 4
      - 2
      - 0
    h:
      - 6
      - 2
      - 0
  faces:
    q1:
      - a
      - b
      - f
      - e
    q2:
      - b
      - c
      - g
      - f
    q3:
      - c
      - d
      - h
      - g
  steps:
    - short: 選ぶ
      select:
        faces:
          - q1
          - q2
          - q3
      verdict: 横に長い板(3分割)を選ぶ。分割があるほど滑らかに曲がる
      state:
        q1: flat
        q2: flat
        q3: flat
    - short: 追加する
      verdict: Bendデフォーマを追加する。まだ角度0で形は変わらない
    - short: 量を調整
      move:
        c:
          - 3.8
          - 0.5
          - 0
        g:
          - 3.8
          - 2.5
          - 0
        d:
          - 5.4
          - 1.6
          - 0
        h:
          - 5.4
          - 3.6
          - 0
      callout:
        value: 角度 45°
      verdict: 角度を45°にすると、右端が持ち上がって板全体が弧になる
      state:
        q1: bend
        q2: bend
        q3: bend
    - short: 順序を確認
      move:
        d:
          - 5.4
          - 1.6
          - 1.2
        h:
          - 5.4
          - 3.6
          - -1.2
      verdict: △ Twistを重ねると右端の上下が逆向きにねじれる。結果は履歴の順序で変わる
      view: iso
      state:
        q3: twist
    - short: アニメーション
      move:
        c:
          - 4
          - 0
          - 0
        g:
          - 4
          - 2
          - 0
        d:
          - 6
          - 0
          - 1.2
        h:
          - 6
          - 2
          - -1.2
      callout:
        value: Bend角度 0°
      verdict: ○ Bend角度にキーを打てば曲がって戻る。Twist分は残るので元の平らな板には戻らない
      view: iso
      state:
        q1: flat
        q2: flat
        q3: twist
  summary: デフォーマはルールで頂点を変形させる。重ねたときは履歴の順序が結果を決める。
  legend:
    - key: flat
      label: 平ら
      tone: gray
      mark: 平
    - key: bend
      label: 曲げ
      tone: amber
      mark: 曲
    - key: twist
      label: ねじれ
      tone: violet
      mark: 捻
tips:
  - 調整の余地があるうちは履歴を消さない。消すとデフォーマの量を後から直せなくなる
  - 重いメッシュでは作業中に一部のデフォーマを無効化し、ビューポートを軽く保つ
  - 曲げたい方向に分割が足りないと角張るので、分割数を先に確かめる
---

## 概要

デフォーマは、メッシュの頂点を直接編集する代わりに、何らかのルールに基づいて自動的に変形させる仕組みの総称。[スキンバインド](/foundations/maya-rigging-basics)や[ブレンドシェイプ](/foundations/maya-blend-shapes-basics)もデフォーマの一種であり、他にもLattice(格子状の枠で囲んで変形)、Bend(曲げる)、Twist(ねじる)など多様な種類がある。

## 基礎文法

代表的なデフォーマの種類:

- **Lattice**: メッシュを格子状の枠(FFD: Free-Form Deformation)で囲み、格子の点を動かすことで滑らかに変形させる
- **Bend/Twist/Squash**: 数式的なルールに基づいて、メッシュを曲げる・ねじる・潰すといった単純な変形を加える
- **Wire**: 曲線に沿ってメッシュを変形させる(髪の毛や布の揺れ等)

## つまずきやすい点

- 複数のデフォーマを同じメッシュに重ねてかけると、[Blenderモディファイアスタックの適用順](/foundations/blender-modifier-stack)と同様に、適用される順序によって最終的な形状が変わる。順序を意識せずに重ねると、意図しない形状になることがある
- デフォーマはメッシュの「頂点の変形履歴」としてシーンに保持される。ヒストリー(履歴)を削除(Delete History)すると、後からデフォーマのパラメータを調整できなくなるため、まだ調整の余地がある段階での不用意な履歴削除は避けるべき
- Lattice等の変形は計算コストがかかるため、複雑なメッシュに多数のデフォーマを重ねると、ビューポートの操作が重くなることがある。作業中は一部のデフォーマを無効化しておくといった対策が有効

## 実装例(コード)

```python
import maya.cmds as cmds

# Latticeデフォーマを作成する例
cmds.lattice("myMesh", divisions=(2, 5, 2))
```
