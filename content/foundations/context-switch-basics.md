---
name: "コンテキストスイッチの基礎"
category: IT知識
subcategory: "OS・アーキテクチャ"
summary: "実行するプロセスやスレッドを切り替えるとき、途中の状態を保存して、別の状態を読み込む処理。"
claim: "コンテキストスイッチは、実行中の状態を保存して、次の処理へ切り替える。"
operationSteps:
  - label: "プロセスAが実行されている"
    note: "CPUが、Aの命令を実行している"
  - label: "切り替えのきっかけが起きる"
    note: "割り当てられた時間の終了(タイマー割り込み)や、入出力の待ちなどで、OSが切り替えを決める"
  - label: "Aの状態を保存する"
    note: "レジスタの内容など、Aの途中の状態を、保存しておく"
  - label: "Bの状態を読み込む"
    note: "次に動かすBの、保存していた状態をCPUへ復元する"
  - label: "Bが続きから実行される"
    note: "Bは、前回止まった続きから、実行を再開する"
quiz:
  - question: "コンテキストスイッチで保存する情報として近いものはどれか"
    choices:
      - "レジスタの内容など、処理の途中の状態"
      - "Webページの文章"
      - "ファイルの名前の一覧"
    answer: 0
    explanation: "あとで続きから再開できるよう、途中の状態を保存する。"
visual:
  kind: zones
  question: AからBへ切り替えるとき、途中の状態はどうなる?
  legend:
    - key: running
      label: CPUで実行中
      tone: green
      mark: ▶
    - key: saved
      label: 状態を保存済み
      tone: amber
      mark: 保
    - key: waiting
      label: 順番待ち
      tone: gray
      mark: ・
  zones:
    - id: cpu
      label: CPU(1つの論理コア)
      note: 同時には1つだけ実行できる
    - id: saveA
      label: Aの保存領域
      note: レジスタの内容などを置く
    - id: saveB
      label: Bの保存領域
      note: 前回止まった状態が入っている
  items:
    - id: a
      label: プロセスA
    - id: b
      label: プロセスB
  steps:
    - short: Aが実行中
      place:
        a: cpu
        b: saveB
      state:
        a: running
        b: saved
      zoneFocus:
        - cpu
      verdict: 1つの論理コアでは、同時に1つの処理しか実行できない
    - short: きっかけ
      highlight:
        - a
      zoneFocus:
        - cpu
      callout:
        value: タイマー割り込み
        label: 切り替えの合図
      verdict: 割り当て時間の終了や入出力の待ちで、OSが切り替えを決める
    - short: Aを保存
      place:
        a: saveA
      state:
        a: saved
      highlight:
        - a
      zoneFocus:
        - saveA
      verdict: Aのレジスタの内容など、途中の状態を保存しておく
    - short: Bを復元
      place:
        b: cpu
      state:
        b: running
      highlight:
        - b
      zoneFocus:
        - saveB
        - cpu
      verdict: Bの保存していた状態をCPUへ復元する
    - short: Bが再開
      highlight:
        - b
      zoneFocus:
        - cpu
      verdict: ○ Bは前回止まった続きから実行を再開する。Aの状態も保存されたまま残る
  summary: 保存と復元を繰り返すことで、多くの処理が同時に動いて見える。切り替え自体にも時間がかかる(オーバーヘッド)。
tips:
  - スレッドを増やして遅くなったら、切り替えコストが支配的でないか疑うとよい
  - Linuxでは/proc/<PID>/statusのctxtで対象プロセスの切り替え回数を確認できる(/proc/selfは開いたコマンド自身を指す)
  - 同じアドレス空間を共有するスレッドの切り替えは、プロセスより軽いと覚えるとよい
---

## 概要

1つの論理コアは、同時には1つの処理しか実行できない。それでも多くの処理が同時に動いて見えるのは、OSが短い時間ごとに実行する処理を切り替えているから。この切り替えで、状態を保存して復元する処理を**コンテキストスイッチ**と呼ぶ。

## 基礎文法

| 用語 | 意味 |
| --- | --- |
| コンテキスト | 処理の途中の状態(レジスタの値など) |
| タイムスライス | 1回の実行に割り当てる時間 |
| オーバーヘッド | 切り替え自体にかかる時間 |

## つまずきやすい点

- 切り替えには時間がかかる。頻繁に切り替わると、本来の処理に使える時間が減る
- スレッドの切り替えは、プロセスの切り替えより軽い。同じアドレス空間を共有できるため
- スレッドの数を増やしすぎると、切り替えのコストで、かえって遅くなる場合がある

## 実装例(コード)

```bash
# Linuxで、対象プロセスのコンテキストスイッチの回数を見る(<PID>は対象のプロセスID)
grep ctxt /proc/<PID>/status
```
