---
name: "ハイパーバイザーの2つの型(Type 1とType 2)"
category: IT知識
subcategory: コンテナ・仮想化
summary: "仮想マシンを動かす土台であるハイパーバイザーには、ハードウェア上で直接動く型と、OSの上で動く型がある。"
operationSteps:
  - label: "ハードウェアの上に何を置くか決める"
    note: "直接ハイパーバイザーか、まずOSか"
  - label: "Type 1はハードウェア上で直接動く"
    note: "サーバー仮想化やクラウドの基盤で使われる"
  - label: "Type 2はホストOSの上で動く"
    note: "手元のPCで別のOSを試す用途に向く"
  - label: "用途で選ぶ"
    note: "性能と集約はType 1、手軽さはType 2"
visual:
  kind: tree
  mode: tree
  question: "仮想マシンの下に積む層は、Type 1と2で何が違う?"
  valueLabel: "向く用途"
  legend:
    - { key: direct, label: "直接動く", tone: green, mark: "1" }
    - { key: hosted, label: "ホストOS上", tone: amber, mark: "2" }
  items:
    - { id: hw, label: "ハードウェア", note: "1台の土台" }
    - { id: t1, label: "ハイパーバイザー", tag: "Type 1", note: "HW上で直接", parent: hw, hidden: true }
    - { id: vm1, label: "仮想マシン", note: "ゲストOSごと", parent: t1, hidden: true }
    - { id: host, label: "ホストOS", note: "ふだんのOS", parent: hw, hidden: true }
    - { id: t2, label: "ハイパーバイザー", tag: "Type 2", note: "ホストOS上", parent: host, hidden: true }
    - { id: vm2, label: "仮想マシン", note: "ゲストOSごと", parent: t2, hidden: true }
  steps:
    - short: "置き方を決める"
      focus: [hw]
      verdict: "仮想マシンとハードウェアの間に、何を挟むかで型が分かれる"
    - short: "Type 1"
      reveal: [t1, vm1]
      state: { t1: direct, vm1: direct }
      focus: [t1, vm1]
      verdict: "Type 1はハードウェア→ハイパーバイザー→仮想マシンの3層"
    - short: "Type 2"
      reveal: [host, t2, vm2]
      state: { host: hosted, t2: hosted, vm2: hosted }
      focus: [host, t2, vm2]
      verdict: "Type 2はホストOSの層が1つ増え、仮想マシンまで4層。木の深さの差がそのまま層の差"
    - short: "用途で選ぶ"
      values: { vm1: "集約と性能", vm2: "手元の検証" }
      focus: [vm1, vm2]
      verdict: "○ 層が1つ違う。集約と性能はType 1、手元の検証の手軽さはType 2"
  summary: "違いはホストOSの層があるかどうか。サーバー集約はType 1、手元の検証はType 2が定番。"
tips:
  - "手元のPCで別OSを試すだけならType 2で足り、サーバー集約にはType 1を選ぶ"
  - "仮想マシンに割り当てるメモリは、ホスト側の空きを超えると全体が遅くなる"
  - "スナップショットを戻すと、その後の変更も消えるため、戻す前に必要なものを退避する"
---

## 概要

ハイパーバイザーは、1台のハードウェアを複数の仮想マシンに分けて見せる土台。ハードウェア上で直接動くType 1(ベアメタル型)と、通常のOS(ホストOS)の上でアプリのように動くType 2(ホスト型)がある。

## 仕組み

- Type 1: ハードウェアの直上にハイパーバイザーが乗り、その上に仮想マシンが並ぶ。サーバーの集約やクラウドの基盤で使われる
- Type 2: ホストOSの上でハイパーバイザーが動き、その中でゲストOSを起動する。手元のPCで別のOSを試す用途に向く
- どちらも、CPUやメモリ、ディスクを仮想マシンごとに割り当て、互いに干渉しないよう分ける
- 層が1つ少ないType 1のほうが、一般に無駄が少なく、多くの仮想マシンを集約しやすい

## つまずきやすい点

- Type 2は手軽だが、ホストOS側の負荷や再起動の影響を受ける。本番の集約用途には向かない
- 仮想マシンを増やしすぎると、CPUやメモリの取り合いで全台が遅くなる。割り当ての合計を見ておく
- コンテナとは違い、仮想マシンはゲストOSごと持つため、起動や容量の面では重い

## 操作例

```
手元のPCで検証する場合(Type 2):
1. 仮想化ソフトをインストールする
2. 仮想マシンを作り、CPUとメモリを割り当てる
3. ゲストOSをインストールして起動する
4. 検証前にスナップショットを取り、失敗したら戻す
```
