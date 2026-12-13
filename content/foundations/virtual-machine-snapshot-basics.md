---
name: "仮想マシンのスナップショットの基礎"
category: IT知識
subcategory: コンテナ・仮想化
summary: "仮想マシンの状態をその時点に凍結して、後から戻れるようにする仕組み。バックアップとは役割が異なる。"
operationSteps:
  - label: "変更前にスナップショットを取る"
    note: "更新や設定変更の直前に取るのが定番"
  - label: "変更を加えて動作を確かめる"
    note: "問題がなければそのまま使い続ける"
  - label: "問題があれば時点まで戻す"
    note: "スナップショット以降の変更は消える"
  - label: "不要になったら削除して統合する"
    note: "残し続けると差分の管理が重くなる"
  - label: "長期の保全はバックアップで行う"
    note: "スナップショットは短期の保険"
visual:
  kind: tree
  mode: tree
  question: "スナップショットに戻すと、何が消える?"
  valueLabel: "状態"
  legend:
    - { key: snap, label: "保存した時点", tone: blue }
    - { key: bad, label: "問題のある変更", tone: pink }
    - { key: ok, label: "正常", tone: green }
  items:
    - { id: base, label: "変更前の状態" }
    - { id: snapshot, label: "スナップショット", parent: base }
    - { id: changed, label: "更新後の状態", parent: snapshot, hidden: true }
    - { id: reverted, label: "戻した状態", parent: snapshot, hidden: true }
  steps:
    - state: { base: ok, snapshot: snap }
      values: { snapshot: "保存済み" }
      focus: [snapshot]
      short: "保存する"
      verdict: "変更前にその時点の状態を凍結する。以後の変更は差分として記録される"
    - reveal: [changed]
      state: { changed: bad }
      values: { changed: "起動しない" }
      focus: [changed]
      short: "変更して確認"
      verdict: "更新後に問題が出た。変更後の状態は使えない"
    - reveal: [reverted]
      state: { reverted: ok }
      values: { reverted: "変更前に復帰" }
      focus: [reverted, snapshot]
      callout: { value: "以降の変更は消える", label: "戻すときの注意" }
      short: "時点へ戻す"
      verdict: "△ 保存した時点に戻れるが、それ以降の変更はすべて消える"
    - enabled: { snapshot: false, changed: false }
      focus: [snapshot]
      short: "削除して統合"
      verdict: "不要になったスナップショットは削除し、差分を統合する"
    - focus: [reverted]
      short: "バックアップ"
      verdict: "○ スナップショットは短期の保険。長期の保全はバックアップで行う"
  summary: "スナップショットは変更前の短期の保険。戻すと以降の変更が消え、長期の保全には使わない。"
tips:
  - "大きな更新の直前に取る習慣にすると、失敗時の戻し先を確保できる"
  - "戻す前に、変更後に作られた必要なデータがないか確認して退避する"
  - "古いスナップショットを残し続けると性能と容量に響くため、期限を決めて消す"
---

## 概要

仮想マシンのスナップショットは、ある時点のディスク状態(設定によりメモリも)を保存し、後からその時点へ戻せるようにする仕組み。更新や設定変更の直前に取る「短期の保険」として使われる。

## 仕組み

- スナップショットを取ると、以後の変更は差分として別に記録され、元の状態が保たれる
- 戻す操作では、スナップショット以降の変更をすべて捨てて、その時点の状態に復帰する
- 不要になったスナップショットを削除すると、差分が本体へ統合される
- 複数の時点を保存して、枝分かれした状態を持つこともできる

## つまずきやすい点

- スナップショットはバックアップの代わりにならない。元のストレージが壊れれば一緒に失われることが多く、長期保全には別途バックアップが要る
- 戻すと、それ以降に作られたデータも消える。戻す前に必要なものを退避する
- 残し続けると差分の管理が重くなり、性能や容量に影響する。取ったら消す期限を決める

## 操作例

```
1. 更新作業の前にスナップショットを取る
2. 更新して、動作を確認する
3. 問題があればスナップショットへ戻す
4. 問題がなければ、確認後にスナップショットを削除する
```
