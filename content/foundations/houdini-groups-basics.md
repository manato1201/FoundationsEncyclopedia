---
name: "グループの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "点や面に名前を付けて、一部だけに処理をかけられるようにする。"
operationSteps:
  - label: "対象を選ぶ"
    note: "名前を付けたい点・面を、条件や選択で決める"
  - label: "Groupノードで名前を付ける"
    note: "選んだ要素を、グループとして登録する"
  - label: "後続のノードでグループを指定する"
    note: "ノードのグループの欄に、名前を入れて、その要素だけを対象にする"
  - label: "結果を確認する"
    note: "指定した部分だけが、処理されたかを確かめる"
  - label: "条件で自動的に作る"
    note: "位置などの条件で、グループを自動で作ることもできる"
visual:
  kind: mesh
  question: 上面だけに名前を付けると、処理はどこにだけ効く?
  legend:
    - key: body
      label: 対象外
      tone: gray
      mark: 他
    - key: top
      label: グループ top
      tone: amber
      mark: top
    - key: colored
      label: 色が付いた
      tone: pink
      mark: 色
  verts:
    a:
      - 0
      - 0
      - 0
    b:
      - 3
      - 0
      - 0
    c:
      - 3
      - 0
      - 2
    d:
      - 0
      - 0
      - 2
    e:
      - 0
      - 2
      - 0
    f:
      - 3
      - 2
      - 0
    g:
      - 3
      - 2
      - 2
    h:
      - 0
      - 2
      - 2
  faces:
    bottom:
      - a
      - b
      - c
      - d
    front:
      - a
      - b
      - f
      - e
    side:
      - b
      - c
      - g
      - f
    top:
      - e
      - f
      - g
      - h
  view: iso
  steps:
    - short: 対象を選ぶ
      verdict: ○ 上面の4点・1面だけを対象に選ぶ
      state:
        bottom: body
        front: body
        side: body
      select:
        faces:
          - top
        verts:
          - e
          - f
          - g
          - h
    - short: 名前を付ける
      verdict: ○ Groupノードで top という名前を登録する
      state:
        top: top
      select:
        faces:
          - top
    - short: グループを指定
      verdict: ○ 後段の色付けノードの欄に top と入れる
      select:
        faces:
          - top
    - short: 結果を確認
      verdict: ○ 上面だけ色が付き、側面と底は変わらない
      state:
        top: colored
    - short: 条件で作る
      verdict: ○ y>1.5 のような位置条件でも同じグループを自動で作れる
      state:
        top: top
      select:
        verts:
          - e
          - f
          - g
          - h
  summary: グループは要素への名前付け。後段は名前を指定するだけで一部にだけ処理できる。
tips:
  - 効かない場合は、点のグループか面のグループか、種類が合っているか確かめる
  - 名前の綴りと大文字小文字が違うと何も選ばれないので、指定欄をそのまま写すとよい
  - 位置条件で作る場合は、形を変えた後も意図した要素が選ばれるか確かめる
---

## 概要

**グループ**は、ジオメトリの**点や面の一部に、名前を付ける**仕組み。後のノードで「このグループだけ」と指定でき、部分的な変形や、色付けができる。

## 基礎文法

| 対象 | 意味 |
| --- | --- |
| 点のグループ | 点に名前を付ける |
| プリミティブのグループ | 面などに名前を付ける |

## つまずきやすい点

- グループの種類(点か面か)が合っていないと、効かない
- 名前の綴りが違うと、何も選ばれない。大文字小文字も区別される
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
group = geo.createNode("groupcreate")  # グループを作るノード
```
