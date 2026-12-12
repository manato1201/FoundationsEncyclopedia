---
name: "VDBの基礎(Houdini)"
category: DCC
subcategory: "Houdini"
summary: "VDBは、体積(ボリューム)を、効率よく持つ形式。形をなめらかに作り変えるのに使う。"
operationSteps:
  - label: "元のジオメトリを用意する"
    note: "メッシュなどの形を用意する"
  - label: "VDBに変換する"
    note: "VDB from Polygonsなどで、メッシュを体積のデータに変換する"
  - label: "体積として加工する"
    note: "膨らませる・縮める・なめらかにするなど、体積の操作をする"
  - label: "メッシュへ戻す"
    note: "必要に応じて、ポリゴンのメッシュへ変換する"
  - label: "結果を確認する"
    note: "形がなめらかに整い、凹みが整ったかを確かめる"
visual:
  kind: grid
  question: メッシュを体積に変えると、凹みや角はどうなる?
  legend:
    - key: mesh
      label: 元のメッシュ
      tone: gray
      mark: 面
    - key: vox
      label: VDBの体積
      tone: cyan
      mark: 体
    - key: done
      label: 整った形
      tone: green
      mark: 整
  rows:
    - '1'
    - '2'
    - '3'
    - '4'
  cols:
    - '1'
    - '2'
    - '3'
    - '4'
    - '5'
  steps:
    - short: 元の形
      cells:
        1,1: mesh
        1,2: mesh
        2,1: mesh
        2,2: mesh
        2,3: mesh
        3,2: mesh
      focus:
        - 1,1
        - 1,2
        - 2,1
        - 2,2
        - 2,3
        - 3,2
      verdict: 角ばって凹みのあるメッシュを用意する
    - short: VDB化
      clear: true
      cells:
        1,1: vox
        1,2: vox
        2,1: vox
        2,2: vox
        2,3: vox
        3,2: vox
        1,3: vox
        2,0: vox
        3,1: vox
        3,3: vox
        0,2: vox
      focus:
        - 1,1
        - 1,2
        - 2,1
        - 2,2
      verdict: 体積のデータに変換すると、表面付近を符号付き距離の値として持つ。内側全体が詰まるわけではない
    - short: 加工
      clear: true
      cells:
        0,2: vox
        1,1: vox
        1,2: vox
        1,3: vox
        2,1: vox
        2,2: vox
        2,3: vox
        3,1: vox
        3,2: vox
        3,3: vox
      focus:
        - 0,2
        - 1,1
        - 1,2
        - 1,3
      verdict: 膨らませ・なめらかにする操作が体積のままできる
    - short: メッシュ化
      cells:
        0,2: done
        1,1: done
        1,2: done
        1,3: done
        2,1: done
        2,2: done
        2,3: done
        3,1: done
        3,2: done
        3,3: done
      focus:
        - 0,2
        - 1,1
        - 1,2
        - 1,3
      verdict: ポリゴンへ戻すと、角の取れた形になる
    - short: 確認
      focus:
        - 2,2
      verdict: ○ 凹みが整い、形がなめらかに整った
  summary: VDBは形を体積で持つ形式。結合や平滑化が安定する代わり、細かさで重さが決まる。
tips:
  - ボクセルサイズは、形の細部が残る範囲でできるだけ粗くすると軽くなる
  - 変換を繰り返すと細部が失われるので、往復は必要な回数にとどめる
  - 荒れて見えたら、加工の前に変換の細かさが足りているか確かめる
---

## 概要

**VDB**は、体積(ボリューム)を、少ないメモリで扱えるデータ形式。メッシュをVDBに変換すると、**形をなめらかにしたり、結合したり**する処理が、安定して行える。流体や煙のシミュレーションの土台にもなる。

## 基礎文法

| 操作 | 役割 |
| --- | --- |
| メッシュからVDB | 形を、体積のデータにする |
| VDBからメッシュ | 体積から、ポリゴンを作る |

## つまずきやすい点

- 変換の細かさ(ボクセルサイズ)が粗いと、形が荒れる。細かいと、重くなる
- 変換を繰り返すと、細部が失われる。必要な回数にとどめる
- 操作の名前や場所は、バージョンによって異なる場合がある。

## 実装例(コード)

```python
import hou

geo = hou.node("/obj").createNode("geo")
vdb = geo.createNode("vdbfrompolygons")  # メッシュをVDBに変換するノード
```
