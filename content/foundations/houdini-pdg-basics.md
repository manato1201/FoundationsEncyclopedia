---
name: PDG(TOPネットワーク)の基礎(Houdini)
category: DCC
subcategory: Houdini
summary: PDGは、たくさんの作業を並べて、並列に実行・管理するための仕組み。
operationSteps:
  - label: 作業の元になるデータを用意する
    note: 処理する対象(ファイルの一覧・パラメーターの組み合わせなど)を、ワークアイテムとして作る
  - label: 処理のノードをつなぐ
    note: キャッシュの作成・レンダリングなど、やりたい処理を、TOPのノードとしてつなぐ
  - label: 依存関係を設定する
    note: 前の処理が終わってから、次の処理が始まるように、つなぎ方で順序が決まる
  - label: 並列に実行する
    note: 依存のない作業は、同時に実行できる。複数のコアや、複数のマシンで実行できる
  - label: 結果と失敗を確認する
    note: 完了したワークアイテムと、失敗したものを確認して、必要なものだけ再実行する
visual:
  kind: graph
  question: 依存のない作業は、どう並列に進む?
  directed: true
  legend:
    - key: wait
      label: 待ち
      tone: gray
      mark: 待
    - key: run
      label: 実行中
      tone: amber
      mark: 実
    - key: done
      label: 完了
      tone: green
      mark: 完
    - key: fail
      label: 失敗
      tone: pink
      mark: 失
  nodes:
    - id: a1
      label: 条件A
      x: 12
      'y': 20
    - id: a2
      label: 条件B
      x: 12
      'y': 50
    - id: a3
      label: 条件C
      x: 12
      'y': 80
    - id: simA
      label: シミュA
      x: 50
      'y': 20
    - id: simB
      label: シミュB
      x: 50
      'y': 50
    - id: simC
      label: シミュC
      x: 50
      'y': 80
    - id: renderA
      label: レンダA
      x: 88
      'y': 20
    - id: renderB
      label: レンダB
      x: 88
      'y': 50
    - id: renderC
      label: レンダC
      x: 88
      'y': 80
  edges:
    - from: a1
      to: simA
    - from: a2
      to: simB
    - from: a3
      to: simC
    - from: simA
      to: renderA
    - from: simB
      to: renderB
    - from: simC
      to: renderC
  steps:
    - short: ワークアイテム
      verdict: ○ 条件A・B・Cの3つの作業単位を作る
      nodes:
        a1: wait
        a2: wait
        a3: wait
      focus:
        - a1
        - a2
        - a3
    - short: ノードをつなぐ
      verdict: ○ 条件ごとに、シミュレーションとレンダリングの処理をつなぐ
      nodes:
        simA: wait
        simB: wait
        simC: wait
        renderA: wait
        renderB: wait
        renderC: wait
    - short: 依存関係
      verdict: ○ 各条件で、レンダリングはその条件のシミュレーションの後、と順序が決まる
      focus:
        - simA
        - renderA
    - short: 並列実行
      verdict: ○ 依存のないA・B・Cは、他条件の完了を待たず同時に走る
      nodes:
        a1: run
        a2: run
        a3: run
        simA: run
        simB: run
        simC: run
      focus:
        - a1
        - a2
        - a3
    - short: 結果と失敗
      verdict: △ Bのシミュレーションだけ失敗。完了分は残し、Bだけ再実行する
      nodes:
        a1: done
        a2: fail
        a3: done
        simA: done
        renderA: done
        simB: fail
        simC: done
        renderC: run
      focus:
        - a2
  summary: PDGは作業をワークアイテムに分け、依存のないものを並列に、失敗したものだけ再実行する。
tips:
  - 保存先が重なると上書きされるので、作業ごとに名前が変わる設定か確かめる
  - 並列数を上げすぎるとメモリが膨らむので、同時に動かす数を調整するとよい
  - 失敗した作業だけ再実行する前に、前工程の結果が残っているか確かめる
---

## 概要

PDG(Procedural Dependency Graph)は、Houdiniで、多数の作業を**ノードでつないで管理・並列実行**する仕組み。作業は **TOP**(Task Operators)というノードで組む。たとえば、条件を変えたシミュレーションを大量に試す、多数のカットをまとめてレンダリングする、といった用途に向く。

## 基礎文法

| 用語           | 意味                                           |
| -------------- | ---------------------------------------------- |
| ワークアイテム | 処理の1単位(1つのファイルや、1つの条件など)    |
| TOPノード      | ワークアイテムを作る・加工する・実行するノード |
| 依存関係       | 前の処理が終わってから次が始まる関係           |

## つまずきやすい点

- 並列に動かすと速くなるが、メモリやディスクの使用量も増える。同時に動かす数を調整する
- 結果の保存先が重なると、上書きされる。ワークアイテムごとに、保存先の名前が変わる設定にする
- 失敗した作業だけを再実行できるが、前の工程の結果が残っていることが前提。キャッシュの扱いを確認する

## 実装例(コード)

```python
import hou

topnet = hou.node("/obj").createNode("topnet", "my_topnet")  # TOPネットワークを作る
```
