---
name: Blenderの3Dビューポート基本操作
category: DCC
subcategory: Blender
masteryBadge: done
summary: 視点操作・オブジェクト選択・基本変形(移動/回転/拡縮)という、全ての作業の土台になる操作。
operationSteps:
  - label: 視点を操作する
    menuPath: 中ボタンドラッグ(回転) / Shift+中ボタン(平行移動) / スクロール(ズーム)
    note: テンキー1/3/7でそれぞれ正面/側面/上面ビューに固定できる
  - label: オブジェクトを選択する
    menuPath: 左クリック(単一選択) / Shift+左クリック(追加選択)
  - label: 移動・回転・拡縮する
    menuPath: G(移動) / R(回転) / S(拡縮)
    note: "続けてX/Y/Zキーを押すと軸を固定できる(例: G→X で X軸方向にのみ移動)"
  - label: 操作を確定する
    note: 左クリックまたはEnterで確定、右クリックまたはEscでキャンセルできる
visual:
  kind: mesh
  question: G→Xで動かすと、箱はどの方向へだけ動く?
  view: iso
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 1
      - 0
      - 0
    c:
      - 1
      - 0
      - 1
    d:
      - 0
      - 0
      - 1
    e:
      - 0
      - 1
      - 0
    f:
      - 1
      - 1
      - 0
    g:
      - 1
      - 1
      - 1
    h:
      - 0
      - 1
      - 1
  faces:
    bottom:
      - a
      - b
      - c
      - d
    top:
      - e
      - f
      - g
      - h
    front:
      - d
      - c
      - g
      - h
    back:
      - a
      - b
      - f
      - e
    left:
      - a
      - d
      - h
      - e
    right:
      - b
      - c
      - g
      - f
  steps:
    - short: 視点を操作
      view: front
      verdict: 中ボタンドラッグで回転、Shift+中ボタンで平行移動、スクロールでズーム。テンキー1で正面ビューに固定できる
    - short: 選択する
      view: iso
      select:
        faces:
          - top
          - front
          - right
      verdict: 左クリックで箱を選択する。Shift+左クリックでほかのオブジェクトも追加選択できる
    - short: G→Xで移動
      move:
        a:
          - 0.8
          - 0
          - 0
        b:
          - 1.8
          - 0
          - 0
        c:
          - 1.8
          - 0
          - 1
        d:
          - 0.8
          - 0
          - 1
        e:
          - 0.8
          - 1
          - 0
        f:
          - 1.8
          - 1
          - 0
        g:
          - 1.8
          - 1
          - 1
        h:
          - 0.8
          - 1
          - 1
      verdict: GのあとXを押すとX軸方向にだけ動く。YとZの位置はずれない
    - short: 確定する
      select:
        faces:
          - top
      verdict: ○ 左クリックかEnterで確定。右クリックかEscなら元の位置に戻してキャンセルできる
  summary: 視点操作・選択・G/R/S+軸固定・確定/キャンセルが、全作業の土台になる。
tips:
  - 移動はGのあとX/Y/Zで軸を固定してから数値を入れると、意図しないずれが出ない
  - 迷子になったらテンキー1/3/7で正面・側面・上面に戻して、向きを立て直す
  - 誤操作したら右クリックかEscでキャンセルできることを、最初に手で覚えておく
---

## 概要

Blenderの3Dビューポート操作は、G(移動)/R(回転)/S(拡縮)というショートカットと軸固定の組み合わせが基本になる。マウスとキーボードの役割分担に慣れると、メニューを介さず直感的にモデリング作業を進められるようになる。

## 操作手順(OperationSteps)

frontmatterの`operationSteps`に記載した4手順が、詳細ページのCSSステップアニメーションと連動して表示されます。

## つまずきやすい点

- 他の3DCCツール(Maya等)とマウスボタンの役割が異なるため、ツール間を行き来すると誤操作しやすい
- 軸固定(X/Y/Zキー)を使わずにドラッグで移動すると、意図しない方向にわずかにずれることが多い。数値入力が必要な場面では軸固定+数値入力が確実
- 操作の確定方法(左クリック/Enter)とキャンセル方法(右クリック/Esc)を覚えておかないと、誤操作からの復帰に時間がかかる
